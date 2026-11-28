#!/usr/bin/env bun
// Verify the preview mechanism (#APEX-15): serve the built bundle with the cache
// policy (exactly what a preview deployment publishes) and boot it in Chromium,
// asserting the real artefact loads. Writes docs/evidence/APEX-15-preview.txt and
// docs/evidence/APEX-15-preview.png.
//
// The CI `preview.yml` publishes this same dist/ to <pages-url>/pr-preview/pr-<n>/
// and comments the URL on the PR; this is the local, dependency-free equivalent.
import { mkdirSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { chromium } from "playwright";
import { createStaticServer } from "../src/deploy/static-server.ts";

const distRoot = resolve(process.cwd(), "dist");
const outDir = resolve(process.cwd(), "docs/evidence");
const server = createStaticServer(distRoot);
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const { port } = server.address();
const origin = `http://127.0.0.1:${port}`;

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

const lines = [
  "# APEX-15 — per-PR preview mechanism verified locally",
  `# ${new Date().toISOString()}`,
  `# serve: scripts/serve-static.mjs dist (cache policy applied) | boot: Chromium`,
  "",
  `preview origin (local): ${origin}/`,
  `ci preview url pattern: <pages-url>/pr-preview/pr-<number>/`,
  "",
];

await page.goto(`${origin}/`, { waitUntil: "load" });
await page
  .waitForFunction(() => Boolean(window.apexStage?.menu), { timeout: 15_000 })
  .catch(() => {});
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
  `verdict: ${state.appRunning && state.menuMounted && errors.length === 0 ? "PASS" : "FAIL"} — the built bundle boots from the preview server`,
);

await browser.close();
server.close();
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "APEX-15-preview.txt"), lines.join("\n"));
console.log(lines.join("\n"));
process.exit(state.appRunning && state.menuMounted && errors.length === 0 ? 0 : 1);
