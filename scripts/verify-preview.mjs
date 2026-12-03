#!/usr/bin/env bun
// Verify the preview mechanism (#APEX-15) and write the evidence file.
//
//   bun scripts/verify-preview.mjs                       # local: serve dist/ with the cache policy
//   bun scripts/verify-preview.mjs --url <live-url>      # live: fetch + boot the DEPLOYED bundle
//
// The live mode is the one that supports the acceptance ("a live preview URL"):
// it asserts the URL answers 200, the entry names a hashed asset that also answers
// 200, records the cache headers the host actually sends, and boots the served
// bundle in Chromium. The local mode stays for a dependency-free smoke of dist/.
//
// Writes docs/evidence/APEX-15-preview.txt and docs/evidence/APEX-15-preview.png.
import { mkdirSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { chromium } from "playwright";
import { waitForFunction } from "../e2e/wait.ts";
import { createStaticServer } from "../src/deploy/static-server.ts";

function argValue(name) {
  const argv = process.argv.slice(2);
  for (let i = 0; i < argv.length; i += 1) {
    const a = argv[i];
    if (a === name) return argv[i + 1] ?? "";
    if (a.startsWith(`${name}=`)) return a.slice(name.length + 1);
  }
  return "";
}

const outDir = resolve(process.cwd(), "docs/evidence");
const liveUrl = argValue("--url").trim();
const mode = liveUrl ? "live" : "local";

let server = null;
let origin;
if (liveUrl) {
  origin = liveUrl.replace(/\/+$/, "");
} else {
  const distRoot = resolve(process.cwd(), "dist");
  server = createStaticServer(distRoot);
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  origin = `http://127.0.0.1:${server.address().port}`;
}

const lines = [
  `# APEX-15 — per-PR preview (${mode} verification)`,
  `# ${new Date().toISOString()}`,
  mode === "live"
    ? "# target: the deployed preview URL | boot: Chromium"
    : "# serve: scripts/serve-static.mjs dist (cache policy applied) | boot: Chromium",
  "",
  `preview url            : ${origin}/`,
  mode === "live" ? "ci preview url pattern: <pages-url>/pr-preview/pr-<number>/" : "",
  "",
];

// HTTP contract: the URL must be served, and the entry's hashed asset too. A local
// static server trivially passes this; a Pages source that ignores gh-pages does not.
let httpOk = true;
const entry = await fetch(`${origin}/`);
lines.push(`GET /                  : HTTP ${entry.status}`, `  cache-control        : ${entry.headers.get("cache-control") ?? "(none)"}`);
httpOk = httpOk && entry.ok;
const html = entry.ok ? await entry.text() : "";
const scriptSrc = html.match(/<script[^>]+src="([^"]+)"/)?.[1] ?? "";
if (scriptSrc) {
  const assetUrl = new URL(scriptSrc, `${origin}/`).toString();
  const asset = await fetch(assetUrl);
  lines.push(
    `GET ${scriptSrc.padEnd(26)}: HTTP ${asset.status}`,
    `  cache-control        : ${asset.headers.get("cache-control") ?? "(none)"}`,
  );
  httpOk = httpOk && asset.ok;
} else {
  lines.push("entry names a hashed asset: MISSING");
  httpOk = false;
}
lines.push("");

const browser = await chromium.launch({
  headless: true,
  args: [
    "--no-sandbox",
    "--use-gl=angle",
    "--use-angle=swiftshader",
    "--enable-unsafe-swiftshader",
    "--ignore-gpu-blocklist",
  ],
});
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
const errors = [];
page.on("pageerror", (e) => errors.push(`pageerror: ${e.message}`));
page.on("console", (m) => m.type() === "error" && errors.push(`console: ${m.text()}`));

await page.goto(`${origin}/`, { waitUntil: "load" });
await waitForFunction(page, () => Boolean(window.apexStage?.menu), 15_000).catch(() => {});
await page.waitForTimeout(800);

const state = await page.evaluate(() => {
  const canvas = document.getElementById("app");
  let webgl2 = false;
  try {
    webgl2 = Boolean(canvas?.getContext("webgl2"));
  } catch {
    webgl2 = false;
  }
  const api = window.apexStage;
  return {
    title: document.title,
    webgl2,
    support: api?.support?.level ?? null,
    quality: api?.quality?.id ?? null,
    appRunning: Boolean(api?.app),
    menuMounted: Boolean(api?.menu?.element),
    stages: api?.library?.list?.().length ?? 0,
  };
});

mkdirSync(outDir, { recursive: true });
await page.screenshot({ path: join(outDir, "APEX-15-preview.png") });
lines.push(
  `document.title         : ${state.title}`,
  `WebGL2                 : ${state.webgl2}`,
  `support level          : ${state.support}`,
  `quality preset         : ${state.quality}`,
  `engine running         : ${state.appRunning}`,
  `menu mounted           : ${state.menuMounted}`,
  `stages in catalog      : ${state.stages}`,
  `console/page errors    : ${errors.length}`,
  ...errors.map((e) => `  - ${e}`),
  "",
);

const pass = httpOk && state.appRunning && state.menuMounted && errors.length === 0;
lines.push(
  `verdict: ${pass ? "PASS" : "FAIL"} — ${
    mode === "live"
      ? "the deployed preview URL answers 200 and the served bundle boots"
      : "the built bundle boots from the local preview server"
  }`,
);

await browser.close();
if (server) server.close();
writeFileSync(join(outDir, "APEX-15-preview.txt"), lines.join("\n"));
console.log(lines.join("\n"));
process.exit(pass ? 0 : 1);
