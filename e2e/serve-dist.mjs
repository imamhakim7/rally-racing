// Shared end-to-end harness (#APEX-16).
//
// One dependency-free static server for the built bundle plus the Chromium
// launch args that give headless CI a real WebGL2 context (SwiftShader/ANGLE).
// Both `e2e/core-journey.mjs` and any future browser gate import this so the
// served MIME table, the path-traversal guard and the GL setup cannot drift.
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { extname, join, normalize, resolve, sep } from "node:path";
import { chromium } from "playwright";

export const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".map": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
  ".ktx2": "application/octet-stream",
  ".glb": "model/gltf-binary",
  ".bin": "application/octet-stream",
  // Encoded bus loops (#APEX-34): served with the media type the pipeline
  // recorded, so a browser gate can prove the build plays real audio.
  ".mp3": "audio/mpeg",
  ".ogg": "audio/ogg",
  ".wav": "audio/wav",
};

/** Headless WebGL2 via software ANGLE so a GPU is not required. */
export const CHROMIUM_ARGS = [
  "--no-sandbox",
  "--use-gl=angle",
  "--use-angle=swiftshader",
  "--enable-unsafe-swiftshader",
  "--ignore-gpu-blocklist",
];

/** Serve `dist/` on an ephemeral port. `close()` stops the server. */
export async function startDistServer(root = "dist") {
  const distRoot = resolve(process.cwd(), root);
  const server = createServer(async (req, res) => {
    try {
      const urlPath = decodeURIComponent((req.url ?? "/").split("?")[0]);
      // Browsers request /favicon.ico unprompted; answer it so a 404 console
      // error cannot mask (or fail) the gate. Real missing assets still 404.
      if (urlPath === "/favicon.ico") {
        res.writeHead(204).end();
        return;
      }
      let filePath = normalize(join(distRoot, urlPath === "/" ? "index.html" : urlPath));
      if (filePath !== distRoot && !filePath.startsWith(distRoot + sep)) {
        res.writeHead(403).end("forbidden");
        return;
      }
      const info = await stat(filePath);
      if (info.isDirectory()) filePath = join(filePath, "index.html");
      const body = await readFile(filePath);
      res.writeHead(200, {
        "content-type": MIME[extname(filePath)] ?? "application/octet-stream",
        "cache-control": "no-store",
      });
      res.end(body);
    } catch {
      res.writeHead(404).end("not found");
    }
  });
  await new Promise((resolveListen) => server.listen(0, "127.0.0.1", resolveListen));
  const { port } = server.address();
  return {
    origin: `http://127.0.0.1:${port}`,
    close: () => new Promise((done) => server.close(done)),
  };
}

/** Launch the pinned Chromium with the software-WebGL2 args. */
export function launchChromium(overrides = {}) {
  const executablePath = process.env.CHROME_BIN ? { executablePath: process.env.CHROME_BIN } : {};
  return chromium.launch({ headless: true, args: CHROMIUM_ARGS, ...executablePath, ...overrides });
}
