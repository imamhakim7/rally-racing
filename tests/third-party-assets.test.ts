import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import {
  renderNotices,
  sha256Hex,
  validateThirdPartyRegistry,
  type RegistryContext,
  type ThirdPartyAsset,
  type ThirdPartyRegistry,
} from "../src/assets/licenses";

/**
 * #APEX-84 — the third-party asset register is the licence/provenance gate.
 * These tests prove the committed register passes, the notices cannot drift, the
 * generator's `firstPartyGenerated` list is real (not hand-maintained), and the
 * validator fails closed on every class of bad import.
 */
const ROOT = process.cwd();
const SOURCE_DIR = join(ROOT, "assets/source");
const REGISTER_PATH = join(ROOT, "docs/assets/third-party-assets.json");
const NOTICES_PATH = join(ROOT, "THIRD-PARTY-NOTICES.md");

const registry = JSON.parse(readFileSync(REGISTER_PATH, "utf8")) as ThirdPartyRegistry;

const realCtx: RegistryContext = {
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

describe("committed third-party register (#APEX-84)", () => {
  it("validates against the committed source tree", () => {
    expect(validateThirdPartyRegistry(registry, realCtx)).toEqual([]);
  });

  it("ships notices that are exactly what the register renders", () => {
    expect(readFileSync(NOTICES_PATH, "utf8")).toBe(renderNotices(registry));
  });

  it("lists exactly the files the deterministic generators still own", async () => {
    // Isolated subprocess: the pipeline tests intentionally mutate global
    // glTF/meshopt state (see debug-multi-pipeline). Running the generators in
    // the same Vitest worker would inherit that polluted state and produce a
    // different GLB hash (e269 vs ab15). A fresh `bun` process guarantees the
    // committed bytes are the generator's deterministic output.
    const { spawnSync } = await import("node:child_process");
    const script = `
      import { buildSampleAssets } from "./src/assets/sample.ts";
      import { buildHeroAssets } from "./src/assets/hero.ts";
      import { createHash } from "node:crypto";
      import { readFileSync } from "node:fs";
      import { join } from "node:path";
      const registry = JSON.parse(readFileSync("docs/assets/third-party-assets.json","utf8"));
      const generated = new Map([...(await buildSampleAssets()), ...(await buildHeroAssets())]);
      const out = { keys: [...generated.keys()].sort(), firstParty: [...registry.firstPartyGenerated].sort(), mismatches: [] as string[] };
      for (const [file, bytes] of generated) {
        const committed = new Uint8Array(readFileSync(join("assets/source", file)));
        const gh = createHash("sha256").update(bytes).digest("hex");
        const ch = createHash("sha256").update(committed).digest("hex");
        if (gh !== ch) out.mismatches.push(\`\${file}: gen \${gh.slice(0,12)} commit \${ch.slice(0,12)}\`);
      }
      console.log(JSON.stringify(out));
    `;
    const result = spawnSync("bun", ["--bun", "-e", script], { encoding: "utf8", cwd: process.cwd() });
    if (result.status !== 0) throw new Error(`generator subprocess failed: ${result.stderr}`);
    const out = JSON.parse(result.stdout.trim().split("\n").pop()!);
    expect(out.keys).toEqual(out.firstParty);
    expect(out.mismatches, `mismatches: ${out.mismatches.join(", ")}`).toEqual([]);
  });

  it("does not let the generator own an imported logical name", () => {
    for (const asset of registry.assets) {
      expect(registry.firstPartyGenerated).not.toContain(asset.file);
    }
  });
});

/* ------------------------------------------------------------ negative paths */

const SOURCE_HOSTS = ["polyhaven.com", "dl.polyhaven.org"];
const GOOD_BYTES = new TextEncoder().encode("committed third-party bytes");

function goodAsset(overrides: Partial<ThirdPartyAsset> = {}): ThirdPartyAsset {
  const base: ThirdPartyAsset = {
    logicalName: "tarmac",
    file: "tarmac.jpg",
    title: "Test asphalt",
    kind: "texture",
    category: "surface",
    source: {
      library: "Poly Haven",
      pageUrl: "https://polyhaven.com/a/asphalt_02",
      downloadUrl: "https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/asphalt_02/asphalt_02_diff_1k.jpg",
      author: "Rob Tuytel",
      retrievedAt: "2026-12-12",
    },
    license: {
      id: "CC0-1.0",
      url: "https://creativecommons.org/publicdomain/zero/1.0/",
      attributionRequired: false,
      attributionText: "Asphalt 02 by Rob Tuytel, Poly Haven (CC0 1.0).",
    },
    processing: { op: "resize-jpeg", width: 128, height: 128, quality: 92 },
    sourceSha256: "1".repeat(64),
    derivedSha256: sha256Hex(GOOD_BYTES),
  };
  return { ...base, ...overrides, source: { ...base.source, ...overrides.source }, license: { ...base.license, ...overrides.license } };
}

function goodRegistry(overrides: Partial<ThirdPartyRegistry> = {}): ThirdPartyRegistry {
  return {
    schemaVersion: 1,
    allowedLicenses: [
      { id: "CC0-1.0", requiresAttribution: false, url: "https://creativecommons.org/publicdomain/zero/1.0/" },
      { id: "CC-BY-4.0", requiresAttribution: true, url: "https://creativecommons.org/licenses/by/4.0/" },
    ],
    allowedSourceHosts: SOURCE_HOSTS,
    firstPartyGenerated: ["gen.png"],
    assets: [goodAsset()],
    ...overrides,
  };
}

function fakeContext(files: Record<string, Uint8Array>): RegistryContext {
  return {
    readFile(file: string): Uint8Array {
      const bytes = files[file];
      if (!bytes) throw new Error(`no such file: ${file}`);
      return bytes;
    },
    listSources(): string[] {
      return Object.keys(files).sort();
    },
  };
}

const baseFiles = { "gen.png": new TextEncoder().encode("generated"), "tarmac.jpg": GOOD_BYTES };

describe("licence gate fails closed (#APEX-84 AC3)", () => {
  it("accepts the minimal valid register", () => {
    expect(validateThirdPartyRegistry(goodRegistry(), fakeContext(baseFiles))).toEqual([]);
  });

  it("rejects a licence that is not on the allowlist", () => {
    const findings = validateThirdPartyRegistry(
      goodRegistry({ assets: [goodAsset({ license: { ...goodAsset().license, id: "CC-BY-NC-4.0" } })] }),
      fakeContext(baseFiles),
    );
    expect(findings.some((f) => f.asset === "tarmac" && f.code === "license")).toBe(true);
  });

  it("rejects an allowlisted licence id whose url does not match the allowlist url", () => {
    const findings = validateThirdPartyRegistry(
      goodRegistry({
        assets: [goodAsset({ license: { ...goodAsset().license, url: "https://example.com/license" } })],
      }),
      fakeContext(baseFiles),
    );
    expect(findings.some((f) => f.code === "license" && f.message.includes("must be https://creativecommons.org/publicdomain/zero/1.0/"))).toBe(true);
  });

  it("rejects an attribution licence without a credit line", () => {
    const findings = validateThirdPartyRegistry(
      goodRegistry({
        assets: [
          goodAsset({
            license: {
              id: "CC-BY-4.0",
              url: "https://creativecommons.org/licenses/by/4.0/",
              attributionRequired: true,
            },
            source: { ...goodAsset().source, author: "" },
          }),
        ],
      }),
      fakeContext(baseFiles),
    );
    expect(findings.some((f) => f.code === "attribution")).toBe(true);
  });

  it("rejects a source outside the approved hosts", () => {
    const findings = validateThirdPartyRegistry(
      goodRegistry({
        assets: [goodAsset({ source: { ...goodAsset().source, pageUrl: "https://example.com/asset" } })],
      }),
      fakeContext(baseFiles),
    );
    expect(findings.some((f) => f.code === "host")).toBe(true);
  });

  it("rejects committed bytes that do not match the pinned derived hash", () => {
    const findings = validateThirdPartyRegistry(
      goodRegistry({ assets: [goodAsset({ derivedSha256: "2".repeat(64) })] }),
      fakeContext(baseFiles),
    );
    expect(findings.some((f) => f.code === "hash")).toBe(true);
  });

  it("rejects a source file that bypasses the register", () => {
    const findings = validateThirdPartyRegistry(goodRegistry(), fakeContext({ ...baseFiles, "mystery.png": new Uint8Array([1]) }));
    expect(findings.some((f) => f.asset === "mystery.png" && f.code === "unregistered")).toBe(true);
  });

  it("rejects an unregistered file with an extension the pipeline does not build", () => {
    // Regression (#APEX-84 R2): coverage used to allowlist extensions, so a `.txt`
    // or any other non-asset file in assets/source/ was invisible to the gate.
    const findings = validateThirdPartyRegistry(
      goodRegistry(),
      fakeContext({ ...baseFiles, "notes.txt": new TextEncoder().encode("not an asset") }),
    );
    expect(findings.some((f) => f.asset === "notes.txt" && f.code === "unregistered")).toBe(true);
  });

  it("rejects a registered file that is missing, or one the generator owns", () => {
    const missing = validateThirdPartyRegistry(goodRegistry(), fakeContext({ "gen.png": baseFiles["gen.png"]! }));
    expect(missing.some((f) => f.code === "missing")).toBe(true);

    const overlap = validateThirdPartyRegistry(
      goodRegistry({ firstPartyGenerated: ["gen.png", "tarmac.jpg"] }),
      fakeContext(baseFiles),
    );
    expect(overlap.some((f) => f.code === "generated")).toBe(true);
  });

  it("rejects duplicate logical names", () => {
    const findings = validateThirdPartyRegistry(
      goodRegistry({
        assets: [
          goodAsset(),
          goodAsset({ file: "tarmac-2.jpg", logicalName: "tarmac", derivedSha256: sha256Hex(new TextEncoder().encode("other")) }),
        ],
      }),
      fakeContext({ ...baseFiles, "tarmac-2.jpg": new TextEncoder().encode("other") }),
    );
    expect(findings.some((f) => f.code === "duplicate")).toBe(true);
  });
});
