/**
 * Cache policy as code (#APEX-15, hardened by #APEX-38).
 *
 * One pure function decides the `Cache-Control` header for any served path, so
 * the CDN `_headers` contract, the local preview server and the tests can never
 * drift:
 *
 *   - the entry document (`/`, `*.html`) is **never cached** — a stale index
 *     would pin a player to an old bundle;
 *   - a file that the build recorded as content-addressed is **immutable** for a
 *     year — the hash in the URL is what makes the long TTL safe (there is no
 *     stale-cache problem because a changed byte changes the URL);
 *   - everything else **revalidates** — correct, not merely fast.
 *
 * Immutability is a **fact read from the build** (`src/deploy/build-manifest.ts`),
 * not a guess from the file name. When a caller supplies that set,
 * {@link cacheControlFor} trusts it absolutely: a path that is not in it
 * revalidates, even if its name *looks* hashed. The pure
 * {@link isHashedAsset} matcher remains as a conservative fallback for callers
 * with no manifest, and is deliberately narrow so a descriptive hyphenated name
 * (`chunk-vendor-shared.js`, `hero-banner-image.png`) is never mistaken for a hash.
 *
 * The immutable string is shared with the asset pipeline (`src/assets/formats.ts`)
 * so the app shell and the runtime bundles advertise the same header.
 */
import { CACHE_CONTROL_IMMUTABLE } from "../assets/formats.ts";

/** The entry document must never be served from cache. */
export const NO_STORE = "no-store";

/** Content-addressed files may be cached for a year (see {@link CACHE_CONTROL_IMMUTABLE}). */
export const IMMUTABLE = CACHE_CONTROL_IMMUTABLE;

/** Unhashed, non-entry files must be revalidated on every use. */
export const REVALIDATE = "public, max-age=0, must-revalidate";

/** The asset manifest describes the build; it must always be re-fetched. */
export const MANIFEST_PATH = "/assets/manifest.json";

/**
 * Vite emits `assets/<name>-<hash>.<ext>` where `<hash>` is a base64url token.
 * The capture is only a *candidate*; {@link looksHashed} decides whether it is
 * hash-shaped, and it must be sufficiently random-looking to be a hash:
 * 8+ characters that contain a digit or underscore, or use mixed case.
 */
const VITE_HASH = /-([A-Za-z0-9_-]{8,})(?:\.[a-z0-9]+)+$/i;

/**
 * The asset pipeline (#APEX-6) emits `<name>.<sha8>.<ext>` — a dot-separated,
 * fixed **8-hex** content hash. Hex-only is itself strong evidence of a hash.
 */
const PIPELINE_HASH = /\.[0-9a-f]{8}(?:\.[a-z0-9]+)+$/i;

/**
 * A hash candidate must be random-looking, not merely long. A descriptive word
 * (`shared`, `library`, `vendor`) is all-lowercase with no digit and no
 * underscore, so it is rejected.
 */
function looksHashed(token: string): boolean {
  if (/[0-9_]/.test(token)) return true;
  return /[a-z]/.test(token) && /[A-Z]/.test(token);
}

/** Strip the query string and fragment; a cache key is path-only. */
function pathOnly(pathname: string): string {
  return (pathname.split("?")[0] ?? "").split("#")[0] ?? "";
}

/** True when the URL contains a content hash and is therefore safe to cache forever. */
export function isHashedAsset(pathname: string): boolean {
  const path = pathOnly(pathname);
  if (!path.startsWith("/assets/")) return false;
  const fileName = path.slice(path.lastIndexOf("/") + 1);
  const candidate = VITE_HASH.exec(fileName);
  if (candidate && looksHashed(candidate[1] ?? "")) return true;
  return PIPELINE_HASH.test(fileName);
}

/**
 * The `Cache-Control` value for a served path.
 *
 * When `immutable` (the build-derived set from `build-manifest.ts`) is given it is
 * authoritative: only its members are immutable, full stop. Without it the policy
 * falls back to the narrow name matcher.
 */
export function cacheControlFor(
  pathname: string,
  immutable?: ReadonlySet<string>,
): string {
  const path = pathOnly(pathname);
  if (path === "/" || path === "" || path.toLowerCase().endsWith(".html")) {
    return NO_STORE;
  }
  // The manifest is the map of what is immutable; it must never be cached itself.
  if (path === MANIFEST_PATH) return REVALIDATE;
  if (immutable) {
    return immutable.has(path) ? IMMUTABLE : REVALIDATE;
  }
  if (isHashedAsset(path)) return IMMUTABLE;
  return REVALIDATE;
}

/**
 * Render the CDN `_headers` file (Cloudflare Pages / Netlify format) from the same
 * policy. Rules are applied in order, so the catch-all default comes first and the
 * specific paths override it.
 *
 * With no `immutable` set this is the **conservative** contract: only the entry
 * document is special-cased, so a host serving `public/` alone revalidates every
 * asset rather than caching one stale. After a build, pass the build-derived set
 * to emit one exact-path `immutable` rule per content-addressed file. There is
 * deliberately **no blanket `/assets/*` rule** — it assumed everything under
 * `/assets/` was content-addressed, the exact bug in #APEX-38.
 */
export function renderHeadersFile(immutable?: Iterable<string>): string {
  const lines = [
    "# Generated by scripts/gen-headers.mjs from src/deploy/cache-policy.ts — do not edit.",
    "# The entry document is never cached; content-addressed assets are immutable.",
    "# Immutable paths are read from the build manifest, never inferred from a name.",
    "/*",
    `  Cache-Control: ${REVALIDATE}`,
    "",
    "/",
    `  Cache-Control: ${NO_STORE}`,
    "",
    "/index.html",
    `  Cache-Control: ${NO_STORE}`,
    "",
    MANIFEST_PATH,
    `  Cache-Control: ${REVALIDATE}`,
    "",
  ];

  const paths = new Set<string>();
  for (const raw of immutable ?? []) {
    const path = pathOnly(raw);
    if (!path.startsWith("/") || /[\s\u0000-\u001f]/.test(path)) continue;
    if (path === MANIFEST_PATH) continue;
    paths.add(path);
  }
  for (const path of [...paths].sort()) {
    lines.push(path, `  Cache-Control: ${IMMUTABLE}`, "");
  }
  return lines.join("\n");
}
