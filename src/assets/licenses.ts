/**
 * Third-party asset licence policy (#APEX-84).
 *
 * One register (`docs/assets/third-party-assets.json`) maps every file under
 * `assets/source/` to its provenance: either the deterministic first-party
 * generators or a vetted third-party source with a licence and byte hashes.
 *
 * This module is pure and dependency-injected (no fs, no network at module
 * load) so the CI gate and the unit tests share exactly one validator. It fails
 * closed: any unknown licence, unapproved host, missing attribution, hash drift
 * or unregistered file is a finding, and the gate exits non-zero.
 */
import { createHash } from "node:crypto";
import { splitExt } from "./hash.ts";

export type AssetKind = "model" | "texture" | "audio";

export interface AllowedLicense {
  id: string;
  requiresAttribution: boolean;
  url: string;
}

export interface ThirdPartySource {
  library: string;
  pageUrl: string;
  downloadUrl: string;
  author: string;
  retrievedAt: string;
}

export interface ResizeJpegProcessing {
  op: "resize-jpeg";
  width: number;
  height: number;
  quality: number;
}

export type AssetProcessing = ResizeJpegProcessing;

export interface ThirdPartyAsset {
  logicalName: string;
  file: string;
  title: string;
  kind: AssetKind;
  category: string;
  source: ThirdPartySource;
  license: {
    id: string;
    url: string;
    attributionRequired: boolean;
    /** Required when the licence (or the author) needs a credit line. */
    attributionText?: string;
  };
  processing: AssetProcessing;
  sourceSha256: string;
  derivedSha256: string;
}

export interface ThirdPartyRegistry {
  schemaVersion: 1;
  allowedLicenses: AllowedLicense[];
  allowedSourceHosts: string[];
  /** Files `assets/sample.ts` + `assets/hero.ts` still generate deterministically. */
  firstPartyGenerated: string[];
  assets: ThirdPartyAsset[];
}

export interface RegistryContext {
  /** Read a committed `assets/source/<file>`; throw when it is missing. */
  readFile(file: string): Uint8Array;
  /** List the file names currently in `assets/source/`. */
  listSources(): string[];
}

export interface LicenseFinding {
  /** The logical name / file the finding is about (`<registry>` for whole-file). */
  asset: string;
  code:
    | "schema"
    | "duplicate"
    | "license"
    | "attribution"
    | "host"
    | "hash"
    | "unregistered"
    | "missing"
    | "generated";
  message: string;
}

const HASH_RE = /^[0-9a-f]{64}$/;

/** Full SHA-256 hex of a byte buffer (the register pins 64 hex chars). */
export function sha256Hex(bytes: Uint8Array): string {
  return createHash("sha256").update(bytes).digest("hex");
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function nonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

function httpsHost(url: string): string | null {
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:" ? parsed.hostname.toLowerCase() : null;
  } catch {
    return null;
  }
}

/** A host is allowed when it equals an entry or is a subdomain of one. */
function hostAllowed(host: string, allowed: readonly string[]): boolean {
  return allowed.some((entry) => {
    const normalised = entry.toLowerCase();
    return host === normalised || host.endsWith(`.${normalised}`);
  });
}

function validateProcessing(asset: ThirdPartyAsset, add: (f: Omit<LicenseFinding, "asset">) => void): void {
  const p = asset.processing as unknown as Record<string, unknown>;
  if (!isRecord(p) || p.op !== "resize-jpeg") {
    add({ code: "schema", message: `unsupported processing op for ${asset.file}; expected resize-jpeg` });
    return;
  }
  if (!Number.isInteger(p.width) || !Number.isInteger(p.height) || (p.width as number) < 1 || (p.height as number) > 2048 || (p.height as number) < 1 || (p.width as number) > 2048) {
    add({ code: "schema", message: `invalid resize dimensions for ${asset.file}` });
  }
  if (!Number.isInteger(p.quality) || (p.quality as number) < 1 || (p.quality as number) > 100) {
    add({ code: "schema", message: `invalid JPEG quality for ${asset.file}` });
  }
}

/**
 * Validate the register against the committed source directory. Returns every
 * finding (empty means pass); never throws for a malformed register.
 */
export function validateThirdPartyRegistry(registry: unknown, ctx: RegistryContext): LicenseFinding[] {
  const findings: LicenseFinding[] = [];
  const addFor = (asset: string, f: Omit<LicenseFinding, "asset">) => findings.push({ asset, ...f });

  if (!isRecord(registry)) {
    return [{ asset: "<registry>", code: "schema", message: "register is not a JSON object" }];
  }
  if (registry.schemaVersion !== 1) {
    addFor("<registry>", { code: "schema", message: "schemaVersion must be 1" });
  }

  const allowedLicenses: AllowedLicense[] = [];
  if (!Array.isArray(registry.allowedLicenses)) {
    addFor("<registry>", { code: "schema", message: "allowedLicenses must be an array" });
  } else {
    for (const entry of registry.allowedLicenses) {
      if (!isRecord(entry) || !nonEmptyString(entry.id) || typeof entry.requiresAttribution !== "boolean" || !nonEmptyString(entry.url) || !httpsHost(entry.url)) {
        addFor("<registry>", { code: "schema", message: "allowedLicenses entries need id, requiresAttribution and an https url" });
        continue;
      }
      allowedLicenses.push({ id: entry.id, requiresAttribution: entry.requiresAttribution, url: entry.url });
    }
  }

  const allowedHosts: string[] = [];
  if (!Array.isArray(registry.allowedSourceHosts) || registry.allowedSourceHosts.length === 0) {
    addFor("<registry>", { code: "schema", message: "allowedSourceHosts must be a non-empty array" });
  } else {
    for (const host of registry.allowedSourceHosts) {
      if (nonEmptyString(host)) allowedHosts.push(host);
      else addFor("<registry>", { code: "schema", message: "allowedSourceHosts entries must be strings" });
    }
  }

  const generated: string[] = [];
  if (!Array.isArray(registry.firstPartyGenerated)) {
    addFor("<registry>", { code: "schema", message: "firstPartyGenerated must be an array" });
  } else {
    for (const file of registry.firstPartyGenerated) {
      if (nonEmptyString(file)) generated.push(file);
      else addFor("<registry>", { code: "schema", message: "firstPartyGenerated entries must be strings" });
    }
  }

  const entries: ThirdPartyAsset[] = [];
  if (!Array.isArray(registry.assets) || registry.assets.length === 0) {
    addFor("<registry>", { code: "schema", message: "assets must be a non-empty array" });
  } else {
    for (const raw of registry.assets) {
      if (!isRecord(raw)) {
        addFor("<registry>", { code: "schema", message: "asset entries must be objects" });
        continue;
      }
      entries.push(raw as unknown as ThirdPartyAsset);
    }
  }

  // Full coverage: every file in `assets/source/` is accounted for, whatever its
  // extension. Extension-allowlisting here was a second copy of `formats.ts` and
  // let a file with any other extension bypass the gate entirely (#APEX-84).
  const sourceFiles = ctx.listSources();
  const sourceSet = new Set(sourceFiles);
  const accounted = new Map<string, { kind: "generated" | "third-party"; logical: string }>();
  const logicalNames = new Map<string, string>();

  for (const file of generated) {
    if (accounted.has(file)) addFor(file, { code: "duplicate", message: `firstPartyGenerated lists ${file} twice` });
    accounted.set(file, { kind: "generated", logical: splitExt(file).base });
  }

  const seenFiles = new Set<string>();
  for (const asset of entries) {
    const label = nonEmptyString(asset.logicalName) ? asset.logicalName : `<entry:${asset.file ?? "?"}>`;
    const add = (f: Omit<LicenseFinding, "asset">) => addFor(label, f);

    for (const key of ["logicalName", "file", "title", "kind", "category", "sourceSha256", "derivedSha256"] as const) {
      if (!nonEmptyString(asset[key])) add({ code: "schema", message: `missing ${key}` });
    }
    if (!isRecord(asset.source) || !isRecord(asset.license) || !isRecord(asset.processing)) {
      add({ code: "schema", message: "source, license and processing must be objects" });
      continue;
    }
    if (!["model", "texture", "audio"].includes(asset.kind)) {
      add({ code: "schema", message: `unknown kind '${asset.kind}'` });
    }
    if (!nonEmptyString(asset.file) || asset.file.includes("/") || asset.file.includes("\\")) {
      add({ code: "schema", message: "file must be a bare name inside assets/source" });
      continue;
    }

    const { base } = splitExt(asset.file);
    if (nonEmptyString(asset.logicalName) && asset.logicalName !== base) {
      add({ code: "schema", message: `logicalName '${asset.logicalName}' must equal the file basename '${base}'` });
    }
    if (seenFiles.has(asset.file)) add({ code: "duplicate", message: `file ${asset.file} is registered twice` });
    seenFiles.add(asset.file);
    if (logicalNames.has(asset.logicalName)) add({ code: "duplicate", message: `logicalName ${asset.logicalName} is registered twice` });
    logicalNames.set(asset.logicalName, asset.file);
    if (accounted.has(asset.file)) add({ code: "generated", message: `${asset.file} cannot be both generated and third-party` });
    accounted.set(asset.file, { kind: "third-party", logical: asset.logicalName });

    // Licence allowlist + attribution obligations.
    const allowed = allowedLicenses.find((l) => l.id === asset.license.id);
    if (!allowed) {
      add({ code: "license", message: `licence '${String(asset.license.id)}' is not on the allowlist` });
    } else {
      if (!nonEmptyString(asset.license.url) || httpsHost(asset.license.url) === null) {
        add({ code: "license", message: "licence url must be https" });
      } else if (asset.license.url !== allowed.url) {
        add({ code: "license", message: `licence url for ${allowed.id} must be ${allowed.url}` });
      }
      if (asset.license.attributionRequired !== allowed.requiresAttribution) {
        add({ code: "license", message: `attributionRequired must be ${allowed.requiresAttribution} for ${allowed.id}` });
      }
    }
    const needsAttribution = allowed?.requiresAttribution === true || asset.license.attributionRequired === true;
    if (needsAttribution && (!nonEmptyString(asset.license.attributionText) || !nonEmptyString(asset.source.author))) {
      add({ code: "attribution", message: "licence requires a credit line: set source.author and license.attributionText" });
    }

    // Download/page provenance must be https on an approved library host.
    const source = asset.source as unknown as Record<string, unknown>;
    for (const [name, value] of [["pageUrl", source.pageUrl], ["downloadUrl", source.downloadUrl]] as const) {
      if (!nonEmptyString(value)) {
        add({ code: "schema", message: `source.${name} is required` });
        continue;
      }
      const host = httpsHost(value);
      if (host === null) add({ code: "host", message: `source.${name} must be https` });
      else if (!hostAllowed(host, allowedHosts)) add({ code: "host", message: `source.${name} host '${host}' is not allowlisted` });
    }
    if (!nonEmptyString(source.library)) add({ code: "schema", message: "source.library is required" });
    if (!nonEmptyString(source.author)) add({ code: "schema", message: "source.author is required" });
    if (!nonEmptyString(source.retrievedAt) || Number.isNaN(Date.parse(source.retrievedAt))) {
      add({ code: "schema", message: "source.retrievedAt must be an ISO date" });
    }

    validateProcessing(asset, add);

    // Byte-level provenance: the committed bytes are exactly the derived bytes.
    for (const [name, hash] of [["sourceSha256", asset.sourceSha256], ["derivedSha256", asset.derivedSha256]] as const) {
      if (nonEmptyString(hash) && !HASH_RE.test(hash)) add({ code: "schema", message: `${name} must be 64 lowercase hex characters` });
    }
    try {
      const bytes = ctx.readFile(asset.file);
      if (HASH_RE.test(asset.derivedSha256) && sha256Hex(bytes) !== asset.derivedSha256) {
        add({ code: "hash", message: `committed ${asset.file} does not match derivedSha256` });
      }
    } catch {
      add({ code: "missing", message: `registered file ${asset.file} is not in assets/source` });
    }
  }

  // Full coverage: no source file may bypass the register.
  for (const file of sourceFiles) {
    if (!accounted.has(file)) addFor(file, { code: "unregistered", message: `${file} is in assets/source but neither generated nor registered` });
  }
  for (const [file, meta] of accounted) {
    if (!sourceSet.has(file)) {
      addFor(file, { code: "missing", message: `registry lists ${file} (${meta.kind}) but assets/source has no such file` });
    }
  }

  return findings;
}

/** Render the committed `THIRD-PARTY-NOTICES.md` from the register (deterministic). */
export function renderNotices(registry: ThirdPartyRegistry): string {
  const order = [...registry.assets].sort((a, b) =>
    a.source.library.localeCompare(b.source.library) || a.file.localeCompare(b.file),
  );
  const lines: string[] = [
    "# Third-party asset notices",
    "",
    "This project includes the third-party assets listed below. Each asset remains",
    "the property of its author and is used under the licence named. The machine-",
    "readable register is `docs/assets/third-party-assets.json`; `bun run",
    "assets:licenses` verifies it in CI.",
    "",
  ];
  for (const asset of order) {
    lines.push(`## ${asset.title} — ${asset.logicalName}`);
    lines.push("");
    lines.push(`- Library: ${asset.source.library}`);
    lines.push(`- Author: ${asset.source.author}`);
    const credit = asset.license.attributionRequired
      ? asset.license.attributionText ?? asset.source.author
      : asset.license.attributionText ?? "Not required by the licence (credited by preference).";
    lines.push(`- Attribution: ${credit}`);
    lines.push(`- Licence: ${asset.license.id} — ${asset.license.url}`);
    lines.push(`- Source: ${asset.source.pageUrl}`);
    lines.push(`- Downloaded from: ${asset.source.downloadUrl} (retrieved ${asset.source.retrievedAt})`);
    const p = asset.processing;
    lines.push(`- Modifications: resized to ${p.width}x${p.height} and re-encoded as JPEG (quality ${p.quality}); pixels otherwise unchanged.`);
    lines.push(`- Shipped file: assets/source/${asset.file}`);
    lines.push(`- SHA-256 (downloaded): ${asset.sourceSha256}`);
    lines.push(`- SHA-256 (committed): ${asset.derivedSha256}`);
    lines.push("");
  }
  return `${lines.join("\n").trimEnd()}\n`;
}
