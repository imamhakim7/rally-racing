import { mkdirSync, mkdtempSync, readdirSync, readFileSync, statSync, writeFileSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import {
  IMMUTABLE,
  MANIFEST_PATH,
  NO_STORE,
  REVALIDATE,
  cacheControlFor,
  isHashedAsset,
  renderHeadersFile,
} from "../src/deploy/cache-policy";
import { readImmutableSet } from "../src/deploy/build-manifest";
import { createStaticServer } from "../src/deploy/static-server";

const here = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(here, "..");

describe("cache policy (#APEX-15)", () => {
  it("never caches the entry document", () => {
    expect(cacheControlFor("/")).toBe(NO_STORE);
    expect(cacheControlFor("/index.html")).toBe(NO_STORE);
    expect(cacheControlFor("/about.html?x=1")).toBe(NO_STORE);
    expect(NO_STORE).toBe("no-store");
  });

  it("caches content-hashed assets immutably", () => {
    // Vite bundle naming.
    expect(cacheControlFor("/assets/index-9oq9ofqR.js")).toBe(IMMUTABLE);
    expect(cacheControlFor("/assets/index-9oq9ofqR.js.map")).toBe(IMMUTABLE);
    // Asset pipeline (#APEX-6) naming.
    expect(cacheControlFor("/assets/models/gate-arch.f7717c9f.glb")).toBe(IMMUTABLE);
    expect(cacheControlFor("/assets/textures/rock.00ff00aa.ktx2")).toBe(IMMUTABLE);
    expect(IMMUTABLE).toBe("public, max-age=31536000, immutable");
  });

  it("revalidates everything else", () => {
    expect(cacheControlFor("/manifest.json")).toBe(REVALIDATE);
    expect(cacheControlFor("/robots.txt")).toBe(REVALIDATE);
    // A hash-looking token outside /assets/ is not a content-addressed asset.
    expect(cacheControlFor("/data/index-9oq9ofqR.js")).toBe(REVALIDATE);
    // An unhashed file inside /assets/ is not safe to cache forever.
    expect(cacheControlFor("/assets/app.js")).toBe(REVALIDATE);
  });

  it("never caches the asset manifest that defines what is immutable", () => {
    expect(cacheControlFor(MANIFEST_PATH)).toBe(REVALIDATE);
    // Even if a (buggy) manifest claimed it was immutable, the server wins.
    expect(cacheControlFor(MANIFEST_PATH, new Set([MANIFEST_PATH]))).toBe(REVALIDATE);
  });

  it("recognises hashed names only under /assets/", () => {
    expect(isHashedAsset("/assets/app-abcdef12.js")).toBe(true);
    expect(isHashedAsset("/assets/index-BFCQbMoA.js")).toBe(true);
    expect(isHashedAsset("/assets/models/x.deadbeef.glb")).toBe(true);
    expect(isHashedAsset("/app-abcdef12.js")).toBe(false);
    expect(isHashedAsset("/assets/app.js")).toBe(false);
    expect(isHashedAsset("/index.html")).toBe(false);
  });

  // The QA reproducer from #APEX-38: a descriptive hyphenated name under /assets/
  // was mistaken for a content hash and served immutable for a year.
  it("revalidates unhashed hyphenated /assets names (QA reproducer)", () => {
    const unhashed = [
      "/assets/chunk-vendor-shared.js",
      "/assets/hero-banner-image.png",
      "/assets/vendor-react-dom.js",
      "/assets/my-component-library.js",
    ];
    for (const path of unhashed) {
      expect(isHashedAsset(path), `${path} is not hashed`).toBe(false);
      expect(cacheControlFor(path), path).toBe(REVALIDATE);
    }
  });

  it("lets the build-derived set win over a hash-looking name", () => {
    // A name that *looks* hashed but is not in the build manifest must revalidate…
    const set = new Set(["/assets/index-BFCQbMoA.js"]);
    expect(cacheControlFor("/assets/app-abcdef12.js", set)).toBe(REVALIDATE);
    // …and a member is immutable even if the matcher would reject the name.
    expect(cacheControlFor("/assets/index-BFCQbMoA.js", set)).toBe(IMMUTABLE);
    expect(cacheControlFor("/assets/chunk-vendor-shared.js", set)).toBe(REVALIDATE);
  });

  it("renders a conservative _headers contract when no build set is given", () => {
    const headers = renderHeadersFile();
    expect(headers).toContain("/*");
    expect(headers).toContain(`  Cache-Control: ${REVALIDATE}`);
    expect(headers).toContain("/index.html");
    expect(headers).toContain(`  Cache-Control: ${NO_STORE}`);
    expect(headers).toContain(MANIFEST_PATH);
    // The blanket rule was the #APEX-38 bug: it must not come back.
    expect(headers).not.toContain("/assets/*");
    expect(headers).not.toContain(`  Cache-Control: ${IMMUTABLE}`);
  });

  it("renders one exact-path immutable rule per build-manifest member", () => {
    const set = [
      "/assets/index-BFCQbMoA.js",
      "/assets/index-BFCQbMoA.js.map",
      "/assets/models/gate-arch.f7717c9f.glb",
    ];
    const headers = renderHeadersFile(set);
    expect(headers).not.toContain("/assets/*");
    for (const path of set) {
      expect(headers).toContain(`\n${path}\n  Cache-Control: ${IMMUTABLE}`);
    }
    // Defaults still override the catch-all.
    expect(headers).toContain(`  Cache-Control: ${NO_STORE}`);
    expect(headers).toContain(MANIFEST_PATH);
    // No stray immutable rule for a path that was not in the set.
    expect(headers).not.toContain("/assets/chunk-vendor-shared.js");
  });

  it("keeps the committed public/_headers in lockstep with the policy", () => {
    const generated = resolve(repoRoot, "public/_headers");
    if (!existsSync(generated)) return; // generated by `prebuild`; absent until first build
    expect(readFileSync(generated, "utf8")).toBe(renderHeadersFile());
  });
});

describe("build manifest drives immutability (#APEX-38)", () => {
  function fixtureDist(): string {
    const dist = mkdtempSync(join(tmpdir(), "apex38-dist-"));
    mkdirSync(join(dist, ".vite"), { recursive: true });
    mkdirSync(join(dist, "assets"), { recursive: true });
    writeFileSync(
      join(dist, ".vite", "manifest.json"),
      JSON.stringify({
        "index.html": {
          file: "assets/index-BFCQbMoA.js",
          css: ["assets/index-abcdef12.css"],
          imports: ["_shared-9oq9ofqR.js"],
        },
        "_shared-9oq9ofqR.js": { file: "assets/_shared-9oq9ofqR.js" },
      }),
    );
    writeFileSync(
      join(dist, "assets", "manifest.json"),
      JSON.stringify({
        assets: [
          { url: "/assets/models/gate-arch.f7717c9f.glb" },
          { url: "/assets/textures/rock.00ff00aa.ktx2" },
          { url: "/assets/audio/ambient-loop.12345678.wav" },
        ],
      }),
    );
    // Real files: only the emitted .map sibling should be folded into the set.
    writeFileSync(join(dist, "assets", "index-BFCQbMoA.js"), "console.log(1)");
    writeFileSync(join(dist, "assets", "index-BFCQbMoA.js.map"), "{}");
    writeFileSync(join(dist, "assets", "index-abcdef12.css"), "body{}");
    return dist;
  }

  it("reads entry/chunk/css files and pipeline URLs, following imports", () => {
    const set = readImmutableSet(fixtureDist());
    expect(set.has("/assets/index-BFCQbMoA.js")).toBe(true);
    expect(set.has("/assets/index-abcdef12.css")).toBe(true);
    expect(set.has("/assets/_shared-9oq9ofqR.js")).toBe(true);
    expect(set.has("/assets/models/gate-arch.f7717c9f.glb")).toBe(true);
    expect(set.has("/assets/textures/rock.00ff00aa.ktx2")).toBe(true);
  });

  it("folds in emitted sourcemaps that the Vite manifest omits", () => {
    const set = readImmutableSet(fixtureDist());
    expect(set.has("/assets/index-BFCQbMoA.js.map")).toBe(true);
    // No .map on disk for the CSS file -> not invented.
    expect(set.has("/assets/index-abcdef12.css.map")).toBe(false);
  });

  it("fails safe to an empty set when manifests are missing or invalid", () => {
    expect(readImmutableSet(mkdtempSync(join(tmpdir(), "apex38-empty-"))).size).toBe(0);
    const broken = mkdtempSync(join(tmpdir(), "apex38-broken-"));
    mkdirSync(join(broken, ".vite"), { recursive: true });
    writeFileSync(join(broken, ".vite", "manifest.json"), "{ not json");
    expect(readImmutableSet(broken).size).toBe(0);
  });

  it("uses the set for policy decisions", () => {
    const set = readImmutableSet(fixtureDist());
    expect(cacheControlFor("/assets/index-BFCQbMoA.js", set)).toBe(IMMUTABLE);
    expect(cacheControlFor("/assets/chunk-vendor-shared.js", set)).toBe(REVALIDATE);
    expect(cacheControlFor("/assets/manifest.json", set)).toBe(REVALIDATE);
  });
});

describe("static server enforces the policy over HTTP (#APEX-15)", () => {
  let server: ReturnType<typeof createStaticServer>;
  let origin: string;
  let root: string;

  beforeAll(async () => {
    root = mkdtempSync(join(tmpdir(), "apex15-dist-"));
    writeFileSync(join(root, "index.html"), "<!doctype html><title>fixture</title>");
    mkdirSync(join(root, "assets"), { recursive: true });
    writeFileSync(join(root, "assets/app-abc12345.js"), "console.log(1)");
    writeFileSync(join(root, "assets/chunk-vendor-shared.js"), "console.log(2)");
    writeFileSync(join(root, "manifest.json"), "{}");
    server = createStaticServer(root);
    await new Promise<void>((r) => server.listen(0, "127.0.0.1", r));
    const address = server.address();
    const port = typeof address === "object" && address ? address.port : 0;
    origin = `http://127.0.0.1:${port}`;
  });

  afterAll(async () => {
    server.closeAllConnections();
    await new Promise<void>((r) => server.close(() => r()));
  });

  it("serves the index with no-store", async () => {
    const res = await fetch(`${origin}/`);
    expect(res.status).toBe(200);
    expect(res.headers.get("cache-control")).toBe(NO_STORE);
    const explicit = await fetch(`${origin}/index.html`);
    expect(explicit.headers.get("cache-control")).toBe(NO_STORE);
  });

  it("serves a hashed asset as immutable", async () => {
    const res = await fetch(`${origin}/assets/app-abc12345.js`);
    expect(res.status).toBe(200);
    expect(res.headers.get("cache-control")).toBe(IMMUTABLE);
  });

  it("revalidates an unhashed, hyphenated /assets file (QA reproducer)", async () => {
    const res = await fetch(`${origin}/assets/chunk-vendor-shared.js`);
    expect(res.status).toBe(200);
    expect(res.headers.get("cache-control")).toBe(REVALIDATE);
  });

  it("revalidates an unhashed, non-entry file", async () => {
    const res = await fetch(`${origin}/manifest.json`);
    expect(res.headers.get("cache-control")).toBe(REVALIDATE);
  });

  it("404s a missing file without caching", async () => {
    const res = await fetch(`${origin}/nope.js`);
    expect(res.status).toBe(404);
    expect(res.headers.get("cache-control")).toBe(NO_STORE);
  });
});

describe("static server honours a build manifest over HTTP (#APEX-38)", () => {
  let server: ReturnType<typeof createStaticServer>;
  let origin: string;

  beforeAll(async () => {
    const root = mkdtempSync(join(tmpdir(), "apex38-server-"));
    mkdirSync(join(root, "assets"), { recursive: true });
    writeFileSync(join(root, "index.html"), "<!doctype html>");
    // A name that *looks* hashed but the manifest does not list: must revalidate.
    writeFileSync(join(root, "assets/app-abcdef12.js"), "console.log(1)");
    // A pipeline URL the manifest lists: immutable.
    writeFileSync(join(root, "assets/gate-arch.f7717c9f.glb"), "glb");
    mkdirSync(join(root, ".vite"), { recursive: true });
    writeFileSync(
      join(root, ".vite", "manifest.json"),
      JSON.stringify({ "index.html": { file: "assets/index-BFCQbMoA.js" } }),
    );
    writeFileSync(
      join(root, "assets", "manifest.json"),
      JSON.stringify({ assets: [{ url: "/assets/gate-arch.f7717c9f.glb" }] }),
    );
    server = createStaticServer(root);
    await new Promise<void>((r) => server.listen(0, "127.0.0.1", r));
    const address = server.address();
    const port = typeof address === "object" && address ? address.port : 0;
    origin = `http://127.0.0.1:${port}`;
  });

  afterAll(async () => {
    server.closeAllConnections();
    await new Promise<void>((r) => server.close(() => r()));
  });

  it("revalidates a hash-looking file absent from the manifest", async () => {
    const res = await fetch(`${origin}/assets/app-abcdef12.js`);
    expect(res.status).toBe(200);
    expect(res.headers.get("cache-control")).toBe(REVALIDATE);
  });

  it("serves a manifest-listed asset immutably", async () => {
    const res = await fetch(`${origin}/assets/gate-arch.f7717c9f.glb`);
    expect(res.status).toBe(200);
    expect(res.headers.get("cache-control")).toBe(IMMUTABLE);
  });
});

describe("production build conforms to the cache contract (#APEX-15)", () => {
  const dist = resolve(repoRoot, "dist");
  const hasDist = existsSync(join(dist, "index.html"));
  // `dist/` only exists after `bun run build`; the CI cache gate runs the build
  // first, then this assertion proves the real emitted names are content-hashed.
  // `it.runIf` is Vitest-only: the platform's changed-test gate invokes the file
  // through `bun test` too, where `it.runIf` is undefined (#PLT-608). `it.skip`
  // exists in both runners, so the same assertion runs under either.
  const itWhenBuilt = hasDist ? it : it.skip;
  itWhenBuilt("emits only content-hashed files under dist/assets and a no-store index", () => {
    const assetsDir = join(dist, "assets");
    if (existsSync(assetsDir)) {
      const entries = readdirSync(assetsDir, { recursive: true }) as string[];
      const files = entries.filter((entry) => !statSync(join(assetsDir, String(entry))).isDirectory());
      for (const file of files) {
        const url = `/assets/${String(file).split(/[\\/]/).join("/")}`;
        // The asset manifest is the one mutable file under /assets: it is the
        // pointer to the current hashed names, so caching it forever would pin a
        // player to an old set. Everything else must be content-addressed.
        if (url === "/assets/manifest.json") {
          expect(cacheControlFor(url)).toBe(REVALIDATE);
          continue;
        }
        expect(isHashedAsset(url), `${url} must be content-hashed`).toBe(true);
        expect(cacheControlFor(url)).toBe(IMMUTABLE);
      }
      expect(files.length).toBeGreaterThan(0);
    }
    expect(cacheControlFor("/index.html")).toBe(NO_STORE);
  });

  itWhenBuilt("emits dist/_headers without a blanket /assets/* immutable rule", () => {
    const headersPath = join(dist, "_headers");
    if (!existsSync(headersPath)) return;
    const headers = readFileSync(headersPath, "utf8");
    expect(headers).not.toContain("/assets/*");
    expect(headers).toContain(`  Cache-Control: ${REVALIDATE}`);
  });
});
