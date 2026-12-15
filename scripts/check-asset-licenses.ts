#!/usr/bin/env bun
/**
 * Third-party asset licence gate (#APEX-84).
 *
 *   bun run assets:licenses                 # CI: fail closed on any finding
 *   bun run assets:licenses --write-notices # regenerate THIRD-PARTY-NOTICES.md
 *
 * Verifies `docs/assets/third-party-assets.json` against the committed
 * `assets/source/` tree: allowlisted licences only, attribution where required,
 * https sources on approved hosts, byte-identical provenance hashes, and full
 * coverage (every source file is either first-party generated or registered).
 * Also drift-checks the generated notices file.
 */
import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import {
  renderNotices,
  validateThirdPartyRegistry,
  type RegistryContext,
  type ThirdPartyAsset,
  type ThirdPartyRegistry,
} from "../src/assets/licenses.ts";

const ROOT = process.cwd();
const REGISTER = join(ROOT, "docs/assets/third-party-assets.json");
const SOURCE_DIR = join(ROOT, "assets/source");
const NOTICES = join(ROOT, "THIRD-PARTY-NOTICES.md");
const writeNotices = process.argv.includes("--write-notices");

function fail(message: string): never {
  console.error(`asset licence gate: ${message}`);
  process.exit(2);
}

if (!existsSync(REGISTER)) fail(`missing register ${REGISTER}`);
if (!existsSync(SOURCE_DIR)) fail(`missing source directory ${SOURCE_DIR} (run 'bun run assets:sample')`);

let registry: ThirdPartyRegistry;
try {
  registry = JSON.parse(readFileSync(REGISTER, "utf8")) as ThirdPartyRegistry;
} catch (error) {
  fail(`cannot parse ${REGISTER}: ${String(error)}`);
}

const ctx: RegistryContext = {
  readFile(file: string): Uint8Array {
    return new Uint8Array(readFileSync(join(SOURCE_DIR, file)));
  },
  listSources(): string[] {
    return readdirSync(SOURCE_DIR, { withFileTypes: true })
      .filter((entry) => entry.isFile())
      .map((entry) => entry.name)
      .sort();
  },
};

const findings = validateThirdPartyRegistry(registry, ctx);

const thirdParty = (registry.assets ?? []) as ThirdPartyAsset[];

function reportAndExit(): never {
  for (const finding of findings) console.error(`! [${finding.code}] ${finding.asset}: ${finding.message}`);
  console.error(`asset licence gate: FAIL (${findings.length} finding${findings.length === 1 ? "" : "s"})`);
  process.exit(1);
}

// A malformed register must fail with its named findings, never crash inside the
// notices renderer. Only a register that validates is rendered.
if (findings.length > 0) reportAndExit();

// The notices are generated from the same register, so they cannot drift.
const expectedNotices = renderNotices(registry);
if (writeNotices) {
  writeFileSync(NOTICES, expectedNotices);
  console.log(`wrote ${NOTICES} (${expectedNotices.length} bytes)`);
} else if (!existsSync(NOTICES)) {
  findings.push({ asset: "<notices>", code: "schema", message: "THIRD-PARTY-NOTICES.md is missing; run 'bun run assets:licenses --write-notices'" });
} else if (readFileSync(NOTICES, "utf8") !== expectedNotices) {
  findings.push({ asset: "<notices>", code: "schema", message: "THIRD-PARTY-NOTICES.md is stale; run 'bun run assets:licenses --write-notices'" });
}
if (findings.length > 0) reportAndExit();

// Count what the register accounts for, not the raw directory listing: a file the
// register does not cover is a finding above, so this number can never overstate
// coverage (#APEX-84 R2).
const generatedCount = registry.firstPartyGenerated?.length ?? 0;
const accounted = thirdParty.length + generatedCount;
console.log(
  `asset licence gate: PASS — ${accounted} sources accounted ` +
    `(${thirdParty.length} registered third-party, ${generatedCount} first-party generated), notices current`,
);
