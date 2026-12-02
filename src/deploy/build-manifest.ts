/**
 * Read the *emitted* build manifests and return the exact set of URL paths that
 * are content-addressed, and therefore the only paths safe to cache immutably
 * (#APEX-38).
 *
 * Why the build and not a name: `cacheControlFor` used to guess immutability from
 * a `name-<token>` regex, which mistook any hyphenated descriptive file
 * (`chunk-vendor-shared.js`, `hero-banner-image.png`) for a content hash and served
 * it `immutable` for a year. A regex can never know whether a name is really a
 * hash; the build does. So immutability becomes a *fact read from the build*, not
 * an inference:
 *
 *   - `dist/.vite/manifest.json` — every Vite entry, chunk and CSS file it emitted;
 *   - `dist/assets/manifest.json` — the asset pipeline (#APEX-6) records (`assets[].url`).
 *
 * Both are produced by the normal build, so the set is exact. Anything not listed
 * revalidates. Fails safe: a missing or malformed manifest contributes an empty set
 * (revalidate), never a blanket `immutable`.
 */
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

/** The subset of a Vite manifest entry we use. */
interface ViteChunk {
  file?: unknown;
  css?: unknown;
  imports?: unknown;
}

/** The subset of the asset-pipeline manifest we use. */
interface PipelineManifest {
  assets?: unknown;
}

/** A URL path is served by a CDN only if it is a rooted, whitespace-free path. */
function toUrlPath(value: unknown): string | null {
  if (typeof value !== "string" || value.length === 0) return null;
  if (/[\s\u0000-\u001f]/.test(value)) return null;
  const path = value.startsWith("/") ? value : `/${value}`;
  return path;
}

/**
 * Collect every file (entry, chunk, CSS) referenced by a Vite manifest, following
 * `imports` transitively. Invalid shapes are ignored.
 */
export function collectViteFiles(manifest: unknown): Set<string> {
  const urls = new Set<string>();
  if (!manifest || typeof manifest !== "object") return urls;
  const entries = manifest as Record<string, ViteChunk>;
  const seen = new Set<string>();

  const visit = (key: string): void => {
    if (seen.has(key)) return;
    seen.add(key);
    const entry = entries[key];
    if (!entry || typeof entry !== "object") return;
    const file = toUrlPath(entry.file);
    if (file) urls.add(file);
    if (Array.isArray(entry.css)) {
      for (const css of entry.css) {
        const url = toUrlPath(css);
        if (url) urls.add(url);
      }
    }
    if (Array.isArray(entry.imports)) {
      for (const imp of entry.imports) {
        if (typeof imp === "string") visit(imp);
      }
    }
  };

  for (const key of Object.keys(entries)) visit(key);
  return urls;
}

/** Collect the content-addressed URLs recorded by the asset pipeline (#APEX-6). */
export function collectPipelineUrls(manifest: unknown): Set<string> {
  const urls = new Set<string>();
  if (!manifest || typeof manifest !== "object") return urls;
  const assets = (manifest as PipelineManifest).assets;
  if (!Array.isArray(assets)) return urls;
  for (const asset of assets) {
    const url = toUrlPath((asset as { url?: unknown } | null)?.url);
    if (url) urls.add(url);
  }
  return urls;
}

function readJson(path: string): unknown {
  try {
    return JSON.parse(readFileSync(path, "utf8"));
  } catch {
    // Missing or malformed: fail safe (contribute nothing, so it revalidates).
    return undefined;
  }
}

/**
 * The exact immutable URL set for a built `dist/`. Empty when the build manifests
 * are absent or unreadable — the safe direction (everything revalidates).
 */
export function readImmutableSet(distDir: string): ReadonlySet<string> {
  const urls = collectViteFiles(readJson(join(distDir, ".vite", "manifest.json")));
  for (const url of collectPipelineUrls(readJson(join(distDir, "assets", "manifest.json")))) {
    urls.add(url);
  }
  // Vite does not list sourcemaps in the manifest, but it emits them next to the
  // file with the same content-addressed name (`<file>.map`). Add each map that
  // actually exists so it gets the same year-long TTL rather than revalidating.
  for (const url of [...urls]) {
    if (!url.startsWith("/")) continue;
    if (existsSync(join(distDir, `${url.slice(1)}.map`))) urls.add(`${url}.map`);
  }
  return urls;
}
