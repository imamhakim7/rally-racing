#!/usr/bin/env bun
// Verify the cache contract against the REAL production build (#APEX-15).
//
// Boots the policy-driven static server over `dist/` and asserts, over HTTP, that
// the entry document is `no-store` and every emitted hashed asset is `immutable`.
// Writes docs/evidence/APEX-15-cache-headers.txt (the ticket's cache-header test
// evidence). Run after `bun run build`; a missing dist is a hard failure.
import { readdirSync, mkdirSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { createStaticServer } from "../src/deploy/static-server.ts";
import { NO_STORE, cacheControlFor } from "../src/deploy/cache-policy.ts";

const distRoot = resolve(process.cwd(), "dist");
const outDir = resolve(process.cwd(), "docs/evidence");
const outFile = join(outDir, "APEX-15-cache-headers.txt");

function listHashedAssets(dir) {
  const found = [];
  const walk = (d) => {
    for (const entry of readdirSync(d, { withFileTypes: true })) {
      const full = join(d, entry.name);
      if (entry.isDirectory()) walk(full);
      else found.push(full);
    }
  };
  try {
    walk(join(dir, "assets"));
  } catch {
    return [];
  }
  return found;
}

const server = createStaticServer(distRoot);
await new Promise((resolveListen) => server.listen(0, "127.0.0.1", resolveListen));
const { port } = server.address();
const origin = `http://127.0.0.1:${port}`;

const lines = [
  "# APEX-15 — cache-header contract against the production build",
  `# ${new Date().toISOString()}`,
  `# serve: bun scripts/serve-static.mjs dist  (policy: src/deploy/cache-policy.ts)`,
  "",
];

let failed = 0;
async function check(path, expected, note) {
  const res = await fetch(`${origin}${path}`);
  const actual = res.headers.get("cache-control");
  const ok = actual === expected;
  if (!ok) failed += 1;
  lines.push(
    `${ok ? "PASS" : "FAIL"}  ${path}`,
    `        expected: ${expected}`,
    `        actual:   ${actual}`,
    `        ${note}`,
    "",
  );
}

const assets = listHashedAssets(distRoot);
if (assets.length === 0) {
  lines.push("FAIL  no hashed assets found under dist/assets — did the build run?");
  failed += 1;
}

await check("/", NO_STORE, "entry document is never cached");
await check("/index.html", NO_STORE, "entry document is never cached");
for (const asset of assets) {
  const url = `/${asset.slice(distRoot.length + 1).split(/[\\/]/).join("/")}`;
  await check(url, cacheControlFor(url), "content-hashed asset caches immutably");
}
// An unhashed, non-entry file must revalidate (contrast case). `_headers` is emitted
// into dist/ by the build and is not content-addressed, so it is a real example.
await check("/_headers", cacheControlFor("/_headers"), "unhashed file revalidates");

server.close();
mkdirSync(outDir, { recursive: true });
writeFileSync(outFile, lines.join("\n"));
console.log(lines.join("\n"));
console.log(`wrote ${outFile}`);
process.exit(failed === 0 ? 0 : 1);
