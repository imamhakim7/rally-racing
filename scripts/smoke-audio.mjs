// Runtime audio gate (#APEX-34).
//
//   bun run build && bun run smoke:audio
//
// The shipped build is only allowed to claim "audio works" if a browser proves
// it. #APEX-17 shipped the mix graph and the loader, but nothing asserted that
// the *deployed* bundle actually fetches, decodes and starts the encoded loops
// — so the build could have been silent and every unit test still green.
//
// This boots the built bundle in headless Chromium, unlocks audio with a real
// gesture, drives a menu-started stage race, and asserts:
//
//   * `assets/manifest.json` ships engine/tyres/wind/rain as encoded
//     audio/mpeg|audio/ogg content-addressed files;
//   * every loop is fetched (2xx) and decoded with no error;
//   * `AudioContext.createBufferSource` was called for the buses;
//   * the live port reports `unlocked`, `activeVoices > 0` and `updates > 0`;
//   * the mix is being driven by the car (engine gain > 0 while accelerating).
//
// The report is a CI artifact (`docs/evidence/APEX-34-audio-probe.json`), not a
// committed claim: the numbers must come from the run that just executed. The
// path is gitignored and `tests/audio-assets.test.ts` fails if it is tracked
// (#APEX-40 — the committed copy carried a local 127.0.0.1 origin).
import { mkdir, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { launchChromium, startDistServer } from "../e2e/serve-dist.mjs";
import { waitForFunction } from "../e2e/wait.ts";

const outDir = resolve(process.cwd(), "docs/evidence");
const reportFile = join(outDir, "APEX-34-audio-probe.json");

const AUDIO_BUSES = ["engine", "tyres", "wind", "rain"];
const ENCODED_TYPES = /^audio\/(mpeg|mp3|ogg)/i;

/** Record every Web Audio / fetch seam before any app code runs. */
function installProbe() {
  const probe = {
    createBufferSource: 0,
    decodes: 0,
    decodeErrors: [],
    fetchErrors: [],
    audioResponses: [],
    manifest: null,
  };
  window.__apexAudioProbe = probe;

  const Ctor = window.AudioContext || window.webkitAudioContext;
  if (Ctor && Ctor.prototype) {
    const proto = Ctor.prototype;
    const create = proto.createBufferSource;
    if (typeof create === "function") {
      proto.createBufferSource = function patchedCreateBufferSource(...args) {
        probe.createBufferSource += 1;
        return create.apply(this, args);
      };
    }
    const decode = proto.decodeAudioData;
    if (typeof decode === "function") {
      proto.decodeAudioData = function patchedDecodeAudioData(...args) {
        probe.decodes += 1;
        const result = decode.apply(this, args);
        if (result && typeof result.catch === "function") {
          result.catch((error) => probe.decodeErrors.push(String(error?.message ?? error)));
        }
        return result;
      };
    }
  }

  const originalFetch = window.fetch.bind(window);
  window.fetch = async (...args) => {
    const url = String(args[0]?.url ?? args[0]);
    try {
      const response = await originalFetch(...args);
      if (/\/assets\/manifest\.json(\?|$)/.test(url)) {
        try {
          probe.manifest = await response.clone().json();
        } catch (error) {
          probe.fetchErrors.push(`manifest parse ${url}: ${String(error?.message ?? error)}`);
        }
      }
      if (/\.(mp3|ogg|wav)(\?|$)/i.test(url)) {
        probe.audioResponses.push({
          url,
          status: response.status,
          contentType: response.headers.get("content-type"),
        });
        if (!response.ok) probe.fetchErrors.push(`${response.status} ${url}`);
      }
      return response;
    } catch (error) {
      probe.fetchErrors.push(`${url}: ${String(error?.message ?? error)}`);
      throw error;
    }
  };
}

async function run() {
  const problems = [];
  const checks = {};
  const { origin, close } = await startDistServer();
  const browser = await launchChromium();
  const context = await browser.newContext({ viewport: { width: 1280, height: 720 } });
  await context.addInitScript(installProbe);
  const page = await context.newPage();
  page.on("pageerror", (error) => problems.push(`pageerror: ${error.message}`));
  page.on("console", (msg) => {
    if (msg.type() === "error") problems.push(`console: ${msg.text()}`);
  });

  try {
    await page.goto(`${origin}/`, { waitUntil: "load" });
    await waitForFunction(page, () => Boolean(window.apexStage?.app), 20_000);

    // #APEX-62: the default entry shows the home menu (no auto-started race), so
    // start a stage through the real menu flow — Play -> stage select -> Race —
    // before driving (the same flow e2e/core-journey.mjs drives). The HUD never
    // renders `stage_select` on its own because the menu owns selection.
    await page.getByRole("button", { name: "Play", exact: true }).click();
    await waitForFunction(
      page,
      () => window.apexStage?.menu?.screen === "stage_select",
      5_000,
    );
    await page.locator(".apex-card").first().click();
    await page.getByRole("button", { name: "Race", exact: true }).click();
    await waitForFunction(
      page,
      () => ["countdown", "racing"].includes(document.querySelector(".apex-hud")?.dataset.phase ?? ""),
      20_000,
    );

    // A real pointer gesture unlocks the AudioContext (browser autoplay policy).
    // The app unlocks once on the first `pointerdown`/`keydown`.
    await page.mouse.click(640, 360);
    await waitForFunction(
      page,
      () => document.querySelector(".apex-hud")?.dataset.phase === "racing",
      20_000,
    );

    // Drive: the engine/tyre buses are only audible with the car moving, and the
    // mix must be written every frame once unlocked.
    await page.keyboard.down("ArrowUp");
    await page.waitForTimeout(3_000);
    await page.keyboard.up("ArrowUp");

    const state = await page.evaluate(() => {
      const audio = window.apexStage?.audio;
      const stats = audio?.port?.stats?.() ?? null;
      const mix = audio?.mixer?.current ?? null;
      return {
        phase: document.querySelector(".apex-hud")?.dataset.phase ?? null,
        support: window.apexStage?.support?.level ?? null,
        stats,
        mix: mix
          ? {
              engineGain: mix.engine?.gain ?? null,
              enginePitch: mix.engine?.pitch ?? null,
              tyresGain: mix.tyres?.gain ?? null,
              ambience: mix.ambience ?? null,
              impactsGain: mix.impacts?.gain ?? null,
              surface: mix.surface ?? null,
            }
          : null,
        probe: window.__apexAudioProbe,
      };
    });

    const probe = state.probe ?? {};
    const manifestAssets = Array.isArray(probe.manifest?.assets) ? probe.manifest.assets : [];
    const audioAssets = manifestAssets.filter((asset) => asset.kind === "audio");
    const byName = new Map(audioAssets.map((asset) => [String(asset.logicalName).toLowerCase(), asset]));

    checks.manifest =
      AUDIO_BUSES.every((bus) => byName.has(bus)) &&
      audioAssets.every((asset) => ENCODED_TYPES.test(String(asset.contentType ?? "")));
    if (!checks.manifest) {
      problems.push(
        `manifest is missing encoded bus loops (have=${audioAssets.map((a) => `${a.logicalName}:${a.contentType}`).join(",")})`,
      );
    }

    checks.fetched =
      probe.audioResponses?.length >= AUDIO_BUSES.length &&
      probe.audioResponses.every((r) => r.status === 200 && ENCODED_TYPES.test(String(r.contentType ?? "")));
    if (!checks.fetched) {
      problems.push(`bus loops were not served as encoded audio: ${JSON.stringify(probe.audioResponses ?? [])}`);
    }

    checks.decoded =
      (probe.decodeErrors?.length ?? 0) === 0 &&
      (probe.fetchErrors?.length ?? 0) === 0 &&
      (probe.decodes ?? 0) >= AUDIO_BUSES.length &&
      (probe.createBufferSource ?? 0) >= AUDIO_BUSES.length;
    if (!checks.decoded) {
      problems.push(
        `decode/start failed (decodes=${probe.decodes}, sources=${probe.createBufferSource}, decodeErrors=${JSON.stringify(probe.decodeErrors)}, fetchErrors=${JSON.stringify(probe.fetchErrors)})`,
      );
    }

    checks.playing =
      state.stats?.available === true &&
      state.stats?.unlocked === true &&
      state.stats?.activeVoices > 0 &&
      state.stats?.updates > 0;
    if (!checks.playing) problems.push(`audio port is not playing: ${JSON.stringify(state.stats)}`);

    checks.mixDriven =
      typeof state.mix?.engineGain === "number" &&
      state.mix.engineGain > 0 &&
      state.phase === "racing";
    if (!checks.mixDriven) {
      problems.push(`engine bus was not driven by the car: ${JSON.stringify(state.mix)}`);
    }

    const ok = problems.length === 0 && Object.values(checks).every(Boolean);
    return {
      ok,
      generatedAt: new Date().toISOString(),
      origin,
      support: state.support,
      manifest: audioAssets.map((asset) => ({
        logicalName: asset.logicalName,
        url: asset.url,
        contentType: asset.contentType ?? null,
        bytes: asset.bytes ?? null,
      })),
      responses: probe.audioResponses ?? [],
      probe: {
        decodes: probe.decodes ?? 0,
        createBufferSource: probe.createBufferSource ?? 0,
        decodeErrors: probe.decodeErrors ?? [],
        fetchErrors: probe.fetchErrors ?? [],
      },
      stats: state.stats,
      mix: state.mix,
      checks,
      problems,
    };
  } finally {
    await context.close().catch(() => {});
    await browser.close().catch(() => {});
    await close();
  }
}

await mkdir(outDir, { recursive: true });
let report;
try {
  report = await run();
} catch (error) {
  report = {
    ok: false,
    generatedAt: new Date().toISOString(),
    checks: {},
    problems: [`fatal: ${error?.stack ?? String(error)}`],
  };
}
await writeFile(reportFile, `${JSON.stringify(report, null, 2)}\n`);
console.log(JSON.stringify(report, null, 2));
if (!report.ok) process.exitCode = 1;
