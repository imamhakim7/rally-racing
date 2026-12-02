/**
 * Dependency-free static server that applies the cache policy (#APEX-15).
 *
 * This is the local equivalent of the CDN: `index.html` is served `no-store`, any
 * content-hashed asset `immutable`, everything else revalidates. It backs the
 * `serve:dist` preview command and the cache-header test / verification, so the
 * header contract is exercised over real HTTP rather than by inspection.
 *
 * Typed here (not in a loose `.mjs`) so `tsc --noEmit` checks it with the rest of
 * the project; `scripts/serve-static.mjs` is a thin CLI wrapper.
 */
import { createServer, type Server } from "node:http";
import { createReadStream, existsSync, statSync } from "node:fs";
import { extname, join, normalize, resolve, sep } from "node:path";
import { readImmutableSet } from "./build-manifest.ts";
import { cacheControlFor } from "./cache-policy.ts";

const MIME: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".map": "application/json; charset=utf-8",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
  ".ktx2": "application/octet-stream",
  ".glb": "model/gltf-binary",
  ".webmanifest": "application/manifest+json; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
};

/**
 * Create (but do not start) a server rooted at `root` that serves with the cache
 * policy applied. Call `.listen()` on the returned server.
 *
 * Immutability is read from the build manifests under `root` (the exact set of
 * content-addressed files). If no manifest is present — e.g. a hand-built fixture
 * tree — the policy falls back to the narrow name matcher. An explicit `immutable`
 * set overrides both (used by tests).
 */
export function createStaticServer(
  root: string,
  immutable?: ReadonlySet<string>,
): Server {
  const distRoot = resolve(root);
  const immutableSet = immutable ?? readImmutableSet(distRoot);
  const policy = (urlPath: string): string =>
    immutableSet.size > 0
      ? cacheControlFor(urlPath, immutableSet)
      : cacheControlFor(urlPath);
  return createServer((req, res) => {
    try {
      const urlPath = decodeURIComponent((req.url ?? "/").split("?")[0] ?? "/");
      // Browsers request /favicon.ico unprompted; answer 204 so a 404 does not
      // mask the gate. Real missing assets still 404 below.
      if (urlPath === "/favicon.ico") {
        res.writeHead(204).end();
        return;
      }
      let filePath = normalize(join(distRoot, urlPath === "/" ? "index.html" : urlPath));
      if (filePath !== distRoot && !filePath.startsWith(distRoot + sep)) {
        res.writeHead(403).end("forbidden");
        return;
      }
      if (existsSync(filePath) && statSync(filePath).isDirectory()) {
        filePath = join(filePath, "index.html");
      }
      if (!existsSync(filePath)) {
        res.writeHead(404, { "cache-control": "no-store" }).end("not found");
        return;
      }
      res.writeHead(200, {
        "content-type": MIME[extname(filePath).toLowerCase()] ?? "application/octet-stream",
        // Key off the *request* path so the served headers match what a CDN would
        // send for that URL (not the resolved file name).
        "cache-control": policy(urlPath),
      });
      createReadStream(filePath).pipe(res);
    } catch {
      res.writeHead(500, { "cache-control": "no-store" }).end("server error");
    }
  });
}
