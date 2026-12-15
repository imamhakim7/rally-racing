#!/usr/bin/env bun
/**
 * Reproducible third-party asset importer (#APEX-84).
 *
 *   bun scripts/import-third-party-assets.ts            # re-import every registered asset
 *   bun scripts/import-third-party-assets.ts --only=tarmac
 *
 * For each entry in `docs/assets/third-party-assets.json`: download the pinned
 * source URL, verify the downloaded SHA-256, apply the declared resize/JPEG
 * re-encode, verify the derived SHA-256, and write `assets/source/<file>`.
 *
 * This is the provenance proof, not a CI step: the derived files are committed,
 * so the build and the licence gate never need the network. A hash mismatch
 * means the upstream file (or the processing) changed — investigate before
 * touching the register.
 */
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import sharp from "sharp";
import type { ThirdPartyAsset, ThirdPartyRegistry } from "../src/assets/licenses.ts";

const ROOT = process.cwd();
const REGISTER = join(ROOT, "docs/assets/third-party-assets.json");
const SOURCE_DIR = join(ROOT, "assets/source");

const onlyArg = process.argv.find((arg) => arg.startsWith("--only="));
const only = onlyArg ? onlyArg.slice("--only=".length) : null;

function sha256(bytes: Uint8Array): string {
  return createHash("sha256").update(bytes).digest("hex");
}

function assertHash(actual: string, expected: string, label: string): void {
  if (actual !== expected) {
    throw new Error(`${label} hash mismatch: expected ${expected}, got ${actual}`);
  }
}

/**
 * The register's `file` is the path written under `assets/source/`, so it must be
 * a bare file name: a separator or `..` would let a bad register escape the
 * source directory. Fail before any bytes touch the tree.
 */
function assertSafeFile(file: string): void {
  if (
    !file ||
    file !== file.trim() ||
    file.includes("/") ||
    file.includes("\\") ||
    file.includes("..")
  ) {
    throw new Error(`refusing to write unsafe register file name: ${JSON.stringify(file)}`);
  }
}

async function processAsset(asset: ThirdPartyAsset): Promise<void> {
  assertSafeFile(asset.file);
  const { source, processing } = asset;
  console.log(`→ ${asset.logicalName}: ${source.downloadUrl}`);
  const response = await fetch(source.downloadUrl, { redirect: "follow" });
  if (!response.ok) throw new Error(`${asset.file}: HTTP ${response.status} for ${source.downloadUrl}`);
  const downloaded = new Uint8Array(await response.arrayBuffer());
  assertHash(sha256(downloaded), asset.sourceSha256, `${asset.file} downloaded`);

  if (processing.op !== "resize-jpeg") {
    throw new Error(`${asset.file}: unsupported processing '${(processing as { op: string }).op}'`);
  }
  const derived = await sharp(downloaded)
    .resize(processing.width, processing.height, { fit: "fill", kernel: "lanczos3" })
    .jpeg({ quality: processing.quality, mozjpeg: true })
    .toBuffer();
  assertHash(sha256(derived), asset.derivedSha256, `${asset.file} derived`);

  mkdirSync(dirname(join(SOURCE_DIR, asset.file)), { recursive: true });
  writeFileSync(join(SOURCE_DIR, asset.file), derived);
  console.log(
    `  downloaded ${downloaded.byteLength}B sha256:${asset.sourceSha256}\n` +
      `  wrote assets/source/${asset.file} ${derived.byteLength}B sha256:${asset.derivedSha256}`,
  );
}

const registry = JSON.parse(readFileSync(REGISTER, "utf8")) as ThirdPartyRegistry;
const assets = registry.assets.filter((asset) => (only ? asset.logicalName === only : true));
if (assets.length === 0) {
  console.error(only ? `no registered asset '${only}'` : "register has no assets");
  process.exit(2);
}

for (const asset of assets) await processAsset(asset);
console.log(`imported ${assets.length} third-party asset${assets.length === 1 ? "" : "s"}; run 'bun run assets:licenses'`);
