// Browser evidence for the home hero logo (#APEX-74).
//
//   bun run build && bun scripts/screenshot-apex74.mjs
//
// Serves the built bundle and, at the three acceptance viewports, probes the
// RENDERED `.apex-logo` box — not the CSS text — to prove the mark:
//   - reads a bounded width (<=200px desktop, <=56px phone);
//   - sits inside its host panel and never overlaps the H1 wordmark;
//   - stays decorative (alt="", aria-hidden).
// Writes `docs/evidence/APEX-74-home-1440.png`, `APEX-74-home-390.png` and
// `APEX-74-home.json`.
import { createServer } from "node:http";
import { mkdir, readFile, stat, writeFile } from "node:fs/promises";
import { extname, join, resolve, normalize, sep } from "node:path";
import { chromium } from "playwright";
import { waitForFunction } from "../e2e/wait.ts";

const distRoot = resolve(process.cwd(), "dist");
const outDir = resolve(process.cwd(), "docs/evidence");

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".map": "application/json; charset=utf-8",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".wasm": "application/wasm",
  ".glb": "model/gltf-binary",
  ".ktx2": "application/octet-stream",
};

const server = createServer(async (req, res) => {
  try {
    const urlPath = decodeURIComponent((req.url ?? "/").split("?")[0]);
    let filePath = normalize(join(distRoot, urlPath === "/" ? "index.html" : urlPath));
    if (filePath !== distRoot && !filePath.startsWith(distRoot + sep)) {
      res.writeHead(403).end("forbidden");
      return;
    }
    const info = await stat(filePath);
    if (info.isDirectory()) filePath = join(filePath, "index.html");
    const body = await readFile(filePath);
    res.writeHead(200, { "content-type": MIME[extname(filePath)] ?? "application/octet-stream" });
    res.end(body);
  } catch {
    res.writeHead(404).end("not found");
  }
});

await new Promise((r) => server.listen(0, "127.0.0.1", r));
const { port } = server.address();
const origin = `http://127.0.0.1:${port}`;

// The three acceptance viewports: desktop and two phone sizes.
const VIEWPORTS = [
  { name: "1440", width: 1440, height: 900, bound: 200 },
  { name: "390", width: 390, height: 844, bound: 56 },
  { name: "360", width: 360, height: 640, bound: 56 },
];

const report = { ok: true, viewports: [], problems: [] };
const fail = (message) => {
  report.ok = false;
  report.problems.push(message);
  console.error(`FAIL: ${message}`);
};

await mkdir(outDir, { recursive: true });
const browser = await chromium.launch({
  args: [
    "--no-sandbox",
    "--use-gl=angle",
    "--use-angle=swiftshader",
    "--enable-unsafe-swiftshader",
    "--ignore-gpu-blocklist",
  ],
});

try {
  for (const viewport of VIEWPORTS) {
    const page = await browser.newPage({ viewport: { width: viewport.width, height: viewport.height } });
    const consoleErrors = [];
    page.on("pageerror", (e) => consoleErrors.push(`pageerror: ${e.message}`));
    page.on("console", (m) => {
      if (m.type() === "error") consoleErrors.push(`console: ${m.text()}`);
    });

    await page.goto(`${origin}/`, { waitUntil: "load" });
    // Wait for the injected hero logo (the async asset loader prepends the <img>).
    await waitForFunction(
      page,
      () => Boolean(document.querySelector(".apex-menu__hero img.apex-logo")),
      15_000,
    );
    // Hide the menu chrome first so "home" is the visible screen.
    await page.evaluate(() => window.apexStage?.menu?.showScreen?.("home"));
    await waitForFunction(
      page,
      () => document.querySelector(".apex-menu")?.dataset.screen === "home",
      5_000,
    );
    await page.waitForTimeout(360);

    const probe = await page.evaluate(() => {
      const rectOf = (sel) => {
        const el = document.querySelector(sel);
        if (!el) return null;
        const r = el.getBoundingClientRect();
        return { left: r.left, right: r.right, top: r.top, bottom: r.bottom, width: r.width, height: r.height };
      };
      const img = document.querySelector(".apex-menu__hero img.apex-logo");
      const logo = img ? rectOf(".apex-menu__hero img.apex-logo") : null;
      const hero = rectOf(".apex-menu__hero");
      const title = rectOf(".apex-menu__title");
      return {
        logo,
        hero,
        title,
        alt: img?.getAttribute("alt") ?? null,
        ariaHidden: img?.getAttribute("aria-hidden") ?? null,
      };
    });

    const entry = { viewport: viewport.name, ...probe, consoleErrors: [...consoleErrors] };
    report.viewports.push(entry);

    if (!probe.logo) {
      fail(`${viewport.name}: no .apex-logo image in the home hero`);
    } else {
      if (probe.logo.width > viewport.bound + 0.5) {
        fail(`${viewport.name}: logo width ${probe.logo.width} > ${viewport.bound}`);
      }
      if (probe.alt !== "") fail(`${viewport.name}: logo alt is not empty (${JSON.stringify(probe.alt)})`);
      if (probe.ariaHidden !== "true") fail(`${viewport.name}: logo is not aria-hidden`);
      if (probe.hero && probe.logo) {
        const inset = (v, lo, hi, who) => {
          if (v < lo - 1) fail(`${viewport.name}: logo ${who} ${v} < host ${lo}`);
          if (v > hi + 1) fail(`${viewport.name}: logo ${who} ${v} > host ${hi}`);
        };
        inset(probe.logo.left, probe.hero.left, probe.hero.right, "left");
        inset(probe.logo.right, probe.hero.left, probe.hero.right, "right");
        inset(probe.logo.top, probe.hero.top, probe.hero.bottom, "top");
        inset(probe.logo.bottom, probe.hero.top, probe.hero.bottom, "bottom");
      }
      if (probe.title && probe.logo.bottom > probe.title.top + 0.5) {
        fail(`${viewport.name}: logo bottom ${probe.logo.bottom} overlaps H1 top ${probe.title.top}`);
      }
    }

    if (viewport.name === "1440" || viewport.name === "390") {
      await page.screenshot({ path: join(outDir, `APEX-74-home-${viewport.name}.png`) });
    }
    await page.close();
  }
} catch (error) {
  fail(`script error: ${error?.message ?? error}`);
} finally {
  const json = `${JSON.stringify(report, null, 2)}\n`;
  await writeFile(join(outDir, "APEX-74-home.json"), json);
  await browser.close();
  server.close();
}

console.log(`\nAPEX-74 home logo evidence: ${report.ok ? "OK" : "FAILED"}`);
if (!report.ok) {
  console.error(report.problems.join("\n"));
  process.exitCode = 1;
}
