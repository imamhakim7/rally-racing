#!/usr/bin/env bun
// Generate `public/_headers` from the single cache policy (#APEX-15).
//
// Vite copies `public/` into `dist/`, so the generated file ships as `dist/_headers`
// — the header contract on any CDN that honours it (Cloudflare Pages / Netlify).
// Running this in `prebuild` keeps the contract and src/deploy/cache-policy.ts in
// lockstep; the file is generated, never hand-edited.
import { mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { renderHeadersFile } from "../src/deploy/cache-policy.ts";

const outPath = resolve(process.cwd(), "public/_headers");
mkdirSync(resolve(process.cwd(), "public"), { recursive: true });
writeFileSync(outPath, renderHeadersFile());
console.log(`headers: wrote ${outPath.replace(`${process.cwd()}/`, "")}`);
