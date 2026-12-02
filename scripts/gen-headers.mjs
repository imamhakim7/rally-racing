#!/usr/bin/env bun
// Generate the CDN `_headers` contract from the single cache policy (#APEX-15,
// hardened by #APEX-38).
//
//   bun scripts/gen-headers.mjs           # -> public/_headers (prebuild, conservative)
//   bun scripts/gen-headers.mjs --dist    # -> dist/_headers  (postbuild, exact set)
//
// `public/_headers` is copied into `dist/` by Vite, but a host that serves `public/`
// alone has no build manifest to read, so the committed file is deliberately
// conservative: it revalidates every asset (only the entry document is special).
// After the real build, `--dist` reads `dist/.vite/manifest.json` and
// `dist/assets/manifest.json` and emits one exact-path `immutable` rule per
// content-addressed file — never a blanket `/assets/*` rule (that assumption was
// the #APEX-38 bug). The file is generated, never hand-edited.
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { readImmutableSet } from "../src/deploy/build-manifest.ts";
import { renderHeadersFile } from "../src/deploy/cache-policy.ts";

const cwd = process.cwd();
const useDist = process.argv.slice(2).includes("--dist");

const outPath = useDist
  ? resolve(cwd, "dist/_headers")
  : resolve(cwd, "public/_headers");

const immutable = useDist ? readImmutableSet(resolve(cwd, "dist")) : undefined;

mkdirSync(dirname(outPath), { recursive: true });
writeFileSync(outPath, renderHeadersFile(immutable));

const count = immutable ? immutable.size : 0;
console.log(
  `headers: wrote ${outPath.replace(`${cwd}/`, "")}` +
    (useDist ? ` (${count} immutable path${count === 1 ? "" : "s"} from the manifest)` : ""),
);
