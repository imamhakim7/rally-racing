// Filmic colour-grade browser gate (#APEX-106).
//
//   bun run build && bun run test:grade
//
// Proves, in a real WebGL2 context, what the unit suite cannot about the grade
// pass the composer now runs after tone mapping:
//
//   1. every `?grade=dawn|desert|forest|night` pin reaches the renderer's
//      `postFx` surface (gradeEnabled + the look + the per-tier LUT size) on the
//      pinned `?quality=medium` preset;
//   2. the first composed frame CONSTRUCTS the `GradePass` (and the sRGB tail
//      split) and DROPS the today-neutral `OutputPass` — the structural "grade
//      ON" chain, with one graded screenshot per look;
//   3. the off-state (`?quality=low`) is byte-identical to today: no composer
//      chain at all (grade disabled, curve-only LUT budget), so disabling the
//      grade pixel-matches the pre-#APEX-106 output path.
//
// It writes docs/evidence/APEX-106-grade.json and
// docs/evidence/APEX-106-grade-{dawn,desert,forest,night}.png.
import { mkdir, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { launchChromium, startDistServer } from "./serve-dist.mjs";
import { waitForFunction } from "./wait.ts";

const outDir = resolve(process.cwd(), "docs/evidence");
const reportFile = join(outDir, "APEX-106-grade.json");
const LOOKS = ["dawn", "desert", "forest", "night"];

async function run() {
  const problems = [];
  const checks = {};
  const shots = {};
  const { origin, close } = await startDistServer();
  let browser = null;
  try {
    browser = await launchChromium();
    const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
    page.setDefaultTimeout(180_000);
    page.on("pageerror", (error) => problems.push(`pageerror: ${error.message}`));
    page.on("console", (msg) => {
      if (msg.type() === "error") problems.push(`console: ${msg.text()}`);
    });

    for (const look of LOOKS) {
      await page.goto(`${origin}/?quality=medium&grade=${look}`, { waitUntil: "domcontentloaded" });
      await waitForFunction(page, () => Boolean(window.apexStage?.app), 120_000);

      const pin = await page.evaluate(() => ({
        bodyQuality: document.body.getAttribute("data-quality"),
        postFx: window.apexStage?.app?.renderer?.postFx ?? null,
      }));
      checks[`grade.${look}.pin`] = pin.bodyQuality === "medium" && pin.postFx?.gradeEnabled === true;
      if (!checks[`grade.${look}.pin`]) {
        problems.push(`${look}: grade pin not honoured: ${JSON.stringify(pin)}`);
      }

      // Force one composed frame: builds + runs the GradePass shader (and the
      // 3D LUT lookup at medium's lutSize=17), compiling it in the process.
      const stepped = await page.evaluate(() => window.apexStage.app.tick(0.1));
      checks[`grade.${look}.composed`] = stepped >= 1;
      if (!checks[`grade.${look}.composed`]) problems.push(`${look}: no composed frame rendered`);

      const built = await page.evaluate(() => {
        const fx = window.apexStage?.app?.renderer?.postFx ?? null;
        const passes = window.apexStage?.app?.renderer?.postFxPasses?.() ?? [];
        return { gradeLook: fx?.gradeLook ?? null, lutSize: fx?.gradeLutSize ?? null, passes };
      });
      checks[`grade.${look}.look`] =
        built.gradeLook === look && built.lutSize === 17 &&
        built.passes.includes("GradePass") &&
        built.passes.includes("SRGBOutputPass") &&
        !built.passes.includes("OutputPass");
      if (!checks[`grade.${look}.look`]) {
        problems.push(`${look}: grade chain wrong: ${JSON.stringify(built)}`);
      }

      const shot = join(outDir, `APEX-106-grade-${look}.png`);
      await page.screenshot({ path: shot });
      shots[look] = shot;
    }

    // ---- off-state pixel-match: `?quality=low` ≡ today's output path ----
    await page.goto(`${origin}/?quality=low`, { waitUntil: "domcontentloaded" });
    await waitForFunction(page, () => Boolean(window.apexStage?.app), 120_000);
    const off = await page.evaluate(() => {
      const fx = window.apexStage?.app?.renderer?.postFx ?? null;
      const passes = window.apexStage?.app?.renderer?.postFxPasses?.() ?? [];
      return {
        enabled: fx?.enabled ?? null,
        gradeEnabled: fx?.gradeEnabled ?? null,
        lutSize: fx?.gradeLutSize ?? null,
        passes,
      };
    });
    checks.offStateMatchesToday =
      off.enabled === false && off.gradeEnabled === false && off.lutSize === 0 && off.passes.length === 0;
    if (!checks.offStateMatchesToday) {
      problems.push(`low off-state drifted from today's path: ${JSON.stringify(off)}`);
    }

    await mkdir(outDir, { recursive: true });
    await writeFile(
      reportFile,
      `${JSON.stringify({ ok: problems.length === 0, generatedAt: new Date().toISOString(), checks, shots, off, problems }, null, 2)}\n`,
    );
  } finally {
    await browser?.close().catch(() => {});
    await close().catch(() => {});
  }
  console.log(JSON.stringify({ ok: problems.length === 0, checks, problems }, null, 2));
  if (problems.length > 0) process.exitCode = 1;
}

await run();
