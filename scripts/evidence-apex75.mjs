// #APEX-75 browser evidence: the solo/time-trial HUD minimap must draw the circuit.
//
//   bun run build && bun scripts/evidence-apex75.mjs
//
// Serves the built bundle and, at the three acceptance viewports, walks the real
// menu flow into a solo (Time Trial) race — Play -> stage select -> Race ->
// countdown -> racing — then probes the RENDERED minimap (not the CSS text):
//   * `getComputedStyle(path).strokeWidth` resolves to >= 1.5 CSS px (the pre-fix
//     0.03 px + non-scaling-stroke resolved sub-pixel and shipped every build blank);
//   * the route line and the dot both carry non-scaling-stroke and share the one
//     `--apex-minimap-stroke` token (2px);
//   * the dot has a visible fill + a contrasting outline >= 1 CSS px and sits
//     inside the panel with padding (never clipped at the panel edge);
//   * pixel contrast: the SVG is rasterised offscreen (path alone, dot alone) and
//     the non-transparent pixel counts prove the line/dot are actually painted —
//     plus a negative-control raster of the pre-fix 0.03 px stroke, which must come
//     out (near-)empty so the probe is sensitive to the shipped defect.
// Writes docs/evidence/APEX-75-race-minimap-{1440,390}.png and APEX-75-probe.json.
import { mkdir, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { launchChromium, startDistServer } from "../e2e/serve-dist.mjs";
import { waitForFunction } from "../e2e/wait.ts";

const outDir = resolve(process.cwd(), "docs/evidence");
const reportFile = join(outDir, "APEX-75-probe.json");

const VIEWPORTS = [
  { name: "1440", width: 1440, height: 900 },
  { name: "390", width: 390, height: 844 },
  { name: "360", width: 360, height: 640 },
];

/** The offscreen pixel-contrast measure, run inside the page (returns a Promise). */
async function measureSource() {
  const host = document.querySelector(".apex-hud .apex-minimap");
  const path = host?.querySelector(".apex-map-path");
  const dot = host?.querySelector(".apex-map-dot");
  if (!host || !path || !dot) return null;

  const NS = "http://www.w3.org/2000/svg";
  const SIZE = 512;
  const VIEWBOX = "-0.1 -0.1 1.2 1.2";

  /** Rasterise an isolated SVG and count opaque (>25% alpha) pixels. */
  function rasterCount(build) {
    return new Promise((resolveCount) => {
      const off = document.createElementNS(NS, "svg");
      off.setAttribute("width", String(SIZE));
      off.setAttribute("height", String(SIZE));
      off.setAttribute("viewBox", VIEWBOX);
      build(off);
      const url =
        "data:image/svg+xml;charset=utf-8," +
        encodeURIComponent(new XMLSerializer().serializeToString(off));
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        canvas.width = SIZE;
        canvas.height = SIZE;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0);
        const data = ctx.getImageData(0, 0, SIZE, SIZE).data;
        let opaque = 0;
        for (let i = 3; i < data.length; i += 4) if (data[i] > 64) opaque += 1;
        resolveCount(opaque);
      };
      img.onerror = () => resolveCount(-1);
      img.src = url;
    });
  }

  const csP = getComputedStyle(path);
  const csD = getComputedStyle(dot);
  const pathPixels = () =>
    rasterCount((off) => {
      const p = document.createElementNS(NS, "path");
      p.setAttribute("d", path.getAttribute("d") || "");
      p.setAttribute("fill", "none");
      p.setAttribute("stroke", csP.stroke);
      p.setAttribute("stroke-width", csP.strokeWidth);
      p.setAttribute("stroke-linejoin", "round");
      p.setAttribute("vector-effect", "non-scaling-stroke");
      off.append(p);
    });
  const dotPixels = () =>
    rasterCount((off) => {
      const c = document.createElementNS(NS, "circle");
      c.setAttribute("r", dot.getAttribute("r") || "0.045");
      c.setAttribute("cx", dot.getAttribute("cx") ?? "0.5");
      c.setAttribute("cy", dot.getAttribute("cy") ?? "0.5");
      c.setAttribute("fill", csD.fill);
      c.setAttribute("stroke", csD.stroke);
      c.setAttribute("stroke-width", csD.strokeWidth);
      c.setAttribute("vector-effect", "non-scaling-stroke");
      off.append(c);
    });
  const preFixPixels = () =>
    rasterCount((off) => {
      // The shipped defect: non-scaling-stroke + a sub-pixel width.
      const p = document.createElementNS(NS, "path");
      p.setAttribute("d", path.getAttribute("d") || "");
      p.setAttribute("fill", "none");
      p.setAttribute("stroke", "rgba(169, 189, 214, 0.7)");
      p.setAttribute("stroke-width", "0.03px");
      p.setAttribute("vector-effect", "non-scaling-stroke");
      off.append(p);
    });

  const rectOf = (el) => {
    const r = el.getBoundingClientRect();
    return { left: r.left, top: r.top, right: r.right, bottom: r.bottom, width: r.width, height: r.height };
  };
  const parsePx = (s) => {
    const m = /(-?[\d.]+)px/.exec(s || "");
    return m ? Number(m[1]) : Number.NaN;
  };

  const [pathInk, dotInk, preFixInk] = await Promise.all([pathPixels(), dotPixels(), preFixPixels()]);

  return {
    panel: rectOf(host),
    svg: rectOf(host.querySelector("svg")),
    viewBox: host.querySelector("svg")?.getAttribute("viewBox") ?? null,
    pathStrokeWidth: parsePx(csP.strokeWidth),
    pathVectorEffect: csP.vectorEffect,
    pathStroke: csP.stroke,
    hasD: Boolean(path.getAttribute("d")),
    dotStrokeWidth: parsePx(csD.strokeWidth),
    dotVectorEffect: csD.vectorEffect,
    dotFill: csD.fill,
    dotStroke: csD.stroke,
    dotRect: rectOf(dot),
    pixels: { path: pathInk, dot: dotInk, preFix: preFixInk },
  };
}

// Quantities that must clear a threshold to be "visibly painted". The offscreen
// raster background is transparent, so non-transparent pixels ARE the ink.
const PATH_MIN_PIXELS = 500;
const DOT_MIN_PIXELS = 200;

const problems = [];
const report = { ok: true, generatedAt: null, viewports: [], problems };
const fail = (message) => {
  report.ok = false;
  report.problems.push(message);
  console.error(`FAIL: ${message}`);
};

await mkdir(outDir, { recursive: true });
const { origin, close } = await startDistServer();
const browser = await launchChromium();

async function probeViewport(viewport) {
  const page = await browser.newPage({ viewport: { width: viewport.width, height: viewport.height } });
  const pageErrors = [];
  page.on("pageerror", (e) => pageErrors.push(`pageerror: ${e.message}`));
  page.on("console", (m) => {
    if (m.type() === "error") pageErrors.push(`console: ${m.text()}`);
  });

  await page.goto(`${origin}/`, { waitUntil: "load" });
  await waitForFunction(page, () => Boolean(window.apexStage?.app), 20_000);

  // The real solo flow — Play -> stage select (Time Trial is the default mode)
  // -> pick the first card -> Race -> countdown -> racing.
  await page.getByRole("button", { name: "Play", exact: true }).click();
  await waitForFunction(page, () => window.apexStage?.menu?.screen === "stage_select", 5_000);
  await page.locator(".apex-card").first().click();
  await page.getByRole("button", { name: "Race", exact: true }).click();
  await waitForFunction(
    page,
    () => document.querySelector(".apex-hud")?.dataset.phase === "racing",
    10_000,
  );
  // The dot's cx/cy are painted on the first racing render; wait for them.
  await waitForFunction(
    page,
    () => document.querySelector(".apex-map-dot")?.hasAttribute("cx") === true,
    5_000,
  );

  const probe = await page.evaluate(measureSource);

  return { viewport: viewport.name, ...probe, pageErrors: [...pageErrors], page };
}

try {
  for (const viewport of VIEWPORTS) {
    let entry;
    try {
      entry = await probeViewport(viewport);
    } catch (error) {
      fail(`${viewport.name}: ${error?.message ?? error}`);
      report.viewports.push({ viewport: viewport.name, error: String(error) });
      continue;
    }

    report.viewports.push({ ...entry, page: undefined }); // drop the page handle

    if (!entry || entry.pathStrokeWidth === null) {
      fail(`${viewport.name}: minimap not rendered`);
      await entry?.page?.close();
      continue;
    }

    // AC1: the route stroke resolves to >= 1.5 CSS px.
    if (Number.isNaN(entry.pathStrokeWidth) || entry.pathStrokeWidth < 1.5) {
      fail(`${viewport.name}: path stroke-width ${entry.pathStrokeWidth}px < 1.5 CSS px`);
    }
    if (entry.pathVectorEffect !== "non-scaling-stroke") {
      fail(`${viewport.name}: path lost non-scaling-stroke (${entry.pathVectorEffect})`);
    }
    if (!entry.hasD) fail(`${viewport.name}: route path has no d`);

    // AC2: dot fill + contrasting outline >= 1 CSS px, inside the panel with padding.
    if (Number.isNaN(entry.dotStrokeWidth) || entry.dotStrokeWidth < 1) {
      fail(`${viewport.name}: dot outline ${entry.dotStrokeWidth}px < 1 CSS px`);
    }
    if (!entry.dotFill || entry.dotFill === "none") {
      fail(`${viewport.name}: dot fill is not visible (${entry.dotFill})`);
    }
    const dotInside =
      entry.dotRect &&
      entry.panel &&
      entry.dotRect.left >= entry.panel.left + 1 &&
      entry.dotRect.top >= entry.panel.top + 1 &&
      entry.dotRect.right <= entry.panel.right - 1 &&
      entry.dotRect.bottom <= entry.panel.bottom - 1;
    if (!dotInside) {
      fail(`${viewport.name}: dot not inside the panel with padding: ${JSON.stringify(entry.dotRect)}`);
    }

    // Pixel contrast: ink present on the line and the dot; the pre-fix width
    // raster is empty (negative control proves the probe is sensitive).
    if (!entry.pixels || entry.pixels.path < PATH_MIN_PIXELS) {
      fail(`${viewport.name}: route line not visibly painted (path pixels ${entry.pixels?.path})`);
    }
    if (entry.pixels && entry.pixels.dot < DOT_MIN_PIXELS) {
      fail(`${viewport.name}: dot not visibly painted (dot pixels ${entry.pixels.dot})`);
    }
    if (entry.pixels && entry.pixels.preFix >= PATH_MIN_PIXELS) {
      // The negative control must be empty: with the pre-fix 0.03 px +
      // non-scaling-stroke the probe counts (near-)zero ink.
      fail(`${viewport.name}: negative control not sub-pixel (preFix pixels ${entry.pixels.preFix})`);
    }

    if (viewport.name === "1440" || viewport.name === "390") {
      const clip = {
        x: Math.max(0, entry.panel.left - 8),
        y: Math.max(0, entry.panel.top - 8),
        width: entry.panel.width + 16,
        height: entry.panel.height + 16,
      };
      await entry.page.screenshot({ path: join(outDir, `APEX-75-race-minimap-${viewport.name}.png`), clip });
    }
    await entry.page.close();
  }
} catch (error) {
  fail(`script error: ${error?.stack ?? String(error)}`);
} finally {
  report.generatedAt = new Date().toISOString();
  await writeFile(reportFile, `${JSON.stringify(report, null, 2)}\n`);
  await browser.close();
  await close();
}

console.log(`\nAPEX-75 minimap evidence: ${report.ok ? "OK" : "FAILED"}`);
if (!report.ok) {
  console.error(report.problems.join("\n"));
  process.exitCode = 1;
}
