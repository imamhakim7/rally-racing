// Browser-AAA composer gate (#APEX-87).
//
//   bun run build && bun run test:aaa
//
// Software-rasterizer CI now boots `low` on the capability verdict (a CPU
// renderer cannot afford the AAA passes), which would otherwise leave the whole
// AAA stack uncovered by any browser gate. This gate pins the preset with the
// `?quality=high` evidence hook and proves, in a real WebGL2 context:
//
//   1. the pin is honoured (`data-quality=high` on body + canvas, and the
//      renderer handle reports the AAA post-config: SSAO, DOF, grain, blur);
//   2. the first composed frame renders without a single console/page error —
//      which compiles every added shader (SSAO, bokeh, afterimage, film, SMAA);
//   3. the scene carries the AAA wiring: 3 cascade shadow lights (sun shadow
//      off), the GI light probe, and a clearcoat physical material on the car.
//
// It writes docs/evidence/APEX-87-aaa.json and APEX-87-composer.png.
import { mkdir, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { launchChromium, startDistServer } from "./serve-dist.mjs";
import { waitForFunction } from "./wait.ts";

const outDir = resolve(process.cwd(), "docs/evidence");
const reportFile = join(outDir, "APEX-87-aaa.json");
const shot = join(outDir, "APEX-87-composer.png");

async function run() {
  const problems = [];
  const checks = {};
  const { origin, close } = await startDistServer();
  let browser = null;
  try {
    browser = await launchChromium();
    const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
    // A SwiftShader first-composed-frame (all AAA shaders compile on it) can
    // block the main thread for tens of seconds; the waits must outlive it.
    page.setDefaultTimeout(180_000);
    page.on("pageerror", (error) => problems.push(`pageerror: ${error.message}`));
    page.on("console", (msg) => {
      if (msg.type() === "error") problems.push(`console: ${msg.text()}`);
    });

    // `domcontentloaded`: with the full AAA stack on a CPU rasterizer the main
    // thread can be mid-composed-frame when `load` would fire.
    await page.goto(`${origin}/?quality=high`, { waitUntil: "domcontentloaded" });
    await waitForFunction(page, () => Boolean(window.apexStage?.app), 120_000);

    const pin = await page.evaluate(() => ({
      bodyQuality: document.body.getAttribute("data-quality"),
      canvasQuality: document.getElementById("app")?.getAttribute("data-quality") ?? null,
      postFx: window.apexStage?.app?.renderer?.postFx ?? null,
    }));
    checks.presetPin = pin.bodyQuality === "high" && pin.canvasQuality === "high";
    if (!checks.presetPin) problems.push(`?quality=high not honoured: ${JSON.stringify(pin)}`);
    const fx = pin.postFx ?? {};
    checks.aaaPostConfig =
      fx.enabled === true &&
      fx.bloom === true &&
      fx.aa === "smaa" &&
      fx.ssaoSamples > 0 &&
      fx.dofAperture > 0 &&
      fx.filmGrain > 0 &&
      fx.motionBlurDamp > 0;
    if (!checks.aaaPostConfig) problems.push(`AAA post config incomplete: ${JSON.stringify(fx)}`);

    // Force at least one composed frame (builds + runs every added pass).
    const stepped = await page.evaluate(() => window.apexStage.app.tick(0.1));
    checks.composedFrame = stepped >= 1;
    if (!checks.composedFrame) problems.push("app.tick rendered no frame");

    // #APEX-87 security pass: assert the passes were CONSTRUCTED, not just
    // configured. buildComposer used to swallow pass-constructor failures
    // silently (now console.error, which this page's error capture fails on),
    // but config-object assertions alone could still certify an absent pass —
    // the composer's live pass list cannot.
    const passNames = await page.evaluate(() => window.apexStage?.app?.renderer?.postFxPasses?.() ?? []);
    const requiredPasses = [
      "RenderPass",
      "SSAOPass",
      "UnrealBloomPass",
      "BokehPass",
      "AfterimagePass",
      "FilmPass",
      "SMAAPass",
      "OutputPass",
    ];
    const missingPasses = requiredPasses.filter((name) => !passNames.includes(name));
    checks.composerPassesBuilt = missingPasses.length === 0;
    if (!checks.composerPassesBuilt) {
      problems.push(`composer is missing constructed passes: ${missingPasses.join(", ")} (have: ${passNames.join(", ")})`);
    }

    const wiring = await page.evaluate(() => {
      const scene = window.apexStage.scene.scene;
      const dir = scene.children.filter((o) => o.isDirectionalLight);
      const carMesh = window.apexStage.player?.mesh;
      let clearcoat = false;
      carMesh?.traverse((o) => {
        const mats = Array.isArray(o.material) ? o.material : [o.material];
        for (const m of mats) if (m?.clearcoat >= 0.5) clearcoat = true;
      });
      return {
        cascadeLights: dir.filter((l) => l.castShadow).length,
        sunShadowOff: window.apexStage.scene.sky.sun.castShadow === false,
        giProbe: scene.children.some((o) => o.name === "sarawedi-gi-probe"),
        probesBaked: (window.apexStage.scene.probes?.size ?? 0) > 0,
        clearcoat,
      };
    });
    checks.cascadedShadows = wiring.cascadeLights === 3 && wiring.sunShadowOff;
    if (!checks.cascadedShadows) problems.push(`CSM wiring wrong: ${JSON.stringify(wiring)}`);
    checks.giProbes = wiring.giProbe && wiring.probesBaked;
    if (!checks.giProbes) problems.push(`GI probe wiring wrong: ${JSON.stringify(wiring)}`);
    checks.clearcoatPaint = wiring.clearcoat === true;
    if (!checks.clearcoatPaint) problems.push("car body has no clearcoat physical material");

    // The screenshot is evidence of the composed frame only. Smoke emission is
    // NOT asserted here — this gate never drives the car; the deterministic
    // seeded particle sim is unit-gated (tests/smoke), visual density is art.
    await page.screenshot({ path: shot });

    await mkdir(outDir, { recursive: true });
    await writeFile(
      reportFile,
      `${JSON.stringify({ ok: problems.length === 0, generatedAt: new Date().toISOString(), checks, wiring, postFx: fx, problems }, null, 2)}\n`,
    );
  } finally {
    await browser?.close().catch(() => {});
    await close().catch(() => {});
  }
  console.log(JSON.stringify({ ok: problems.length === 0, checks, problems }, null, 2));
  if (problems.length > 0) process.exitCode = 1;
}

await run();
