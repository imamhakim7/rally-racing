import { defineConfig } from "vite";

// Apex Rally — Vite app shell. The renderer, loop and scene all live under
// `src/engine`; `index.html` only carries the single boot canvas (#app).
//
// `base: "./"` keeps every asset URL relative to the document, so the same build
// runs from the dev server, a file server, a GitHub Pages project site
// (`/rally-racing/`) or a per-PR preview subpath (`/rally-racing/pr-preview/pr-N/`)
// without a rebuild (#APEX-24, #APEX-15).
//
// #APEX-15: the production build is content-addressed — every emitted asset carries
// a hash in its file name, so `src/deploy/cache-policy.ts` can serve `/assets/*`
// `immutable` and the entry document `no-store`. `manifest: true` lets the cache
// test enumerate the real emitted names and prove none is unhashed.
export default defineConfig({
  base: "./",
  build: {
    target: "es2022",
    outDir: "dist",
    sourcemap: true,
    assetsDir: "assets",
    manifest: true,
  },
  server: {
    port: 5173,
  },
});
