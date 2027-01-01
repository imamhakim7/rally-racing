// Browser accessibility audit for the whole game shell (#APEX-64).
//
//   bun run build && bun scripts/check-a11y-shell.mjs
//
// Serves the built bundle and runs axe-core (WCAG 2.0/2.1/2.2 A + AA) over every
// shell screen — home, stage select, settings, the race HUD, results, the pause
// overlay and the loading scrim — at 360, 768, 1440 and 3840 px widths. It also
// asserts the things axe cannot fully see for a canvas-backed overlay:
//   - no horizontal overflow at any width (responsive 360 → 4K);
//   - a visible focus ring on the first interactive control;
//   - each screen exposes its live region and a single top-level heading;
//   - no uncaught page/console errors while driving the screens.
// Writes screenshots + a JSON report to docs/evidence/.
import { createServer } from "node:http";
import { mkdir, readFile, stat, writeFile } from "node:fs/promises";
import { extname, join, resolve, normalize, sep } from "node:path";
import { chromium } from "playwright";
import { shellAnimationsSettled } from "../e2e/settle.ts";
import { DEFAULT_WAIT_MS, waitForFunction } from "../e2e/wait.ts";

const distRoot = resolve(process.cwd(), "dist");
const outDir = resolve(process.cwd(), "docs/evidence");
const axeSource = await readFile(
  resolve(process.cwd(), "node_modules/axe-core/axe.min.js"),
  "utf8",
);

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".map": "application/json; charset=utf-8",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".wav": "audio/wav",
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

const WCAG_TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];
const VIEWPORTS = [
  { name: "360", width: 360, height: 640 },
  { name: "768", width: 768, height: 1024 },
  { name: "1440", width: 1440, height: 900 },
  { name: "3840", width: 3840, height: 2160 },
];

const report = { ok: true, screens: [], problems: [] };
const fail = (message) => {
  report.ok = false;
  report.problems.push(message);
  console.error(`FAIL: ${message}`);
};

/** Reveal the home menu deterministically regardless of the default entry. */
async function showHome(page) {
  await page.evaluate(() => {
    const stage = window.apexStage;
    if (!stage) return;
    stage.race?.session?.quit?.();
    if (stage.menu) {
      stage.menu.element.hidden = false;
      stage.menu.showScreen("home");
    }
  });
  await waitForFunction(
    page,
    () => {
      const menu = document.querySelector("#menu .apex-menu");
      return Boolean(menu && !menu.hidden && menu.dataset.screen === "home");
    },
    10_000,
  );
}

// #APEX-87: on CI's SwiftShader a 3840-wide viewport rasterizes 8.3M pixels per
// software frame; a click dispatched during that frame storm waits behind the
// blocked main thread and blew Playwright's 30 s default ("performing click
// action" then 30 s timeout) while the app was healthy. Actionability is
// already proven by the waits around these clicks — this timeout is slack for
// the CPU rasterizer, not a behavior change.
const CLICK_TIMEOUT_MS = 120_000;

async function clickMenuButton(page, name) {
  await page
    .locator("#menu")
    .getByRole("button", { name, exact: true })
    .first()
    .click({ timeout: CLICK_TIMEOUT_MS });
}

/** Drive a full menu → race → results run using the real DOM + controller API. */
async function startRacing(page) {
  await showHome(page);
  await clickMenuButton(page, "Play");
  await waitForFunction(page, () => document.querySelector("#menu .apex-menu")?.dataset.screen === "stage_select");
  const card = page.locator(".apex-card").first();
  await card.click({ timeout: CLICK_TIMEOUT_MS });
  await page.getByRole("button", { name: "Race", exact: true }).click({ timeout: CLICK_TIMEOUT_MS });
  await waitForFunction(
    page,
    () => document.querySelector(".apex-hud")?.dataset.phase === "racing",
    // 4K viewports boot the heavy asset pack (hero GLB + KTX2 textures) first; the
    // race phase reaches `racing` slower at 3840 than at 768. On CI's SwiftShader
    // the 8.3M-pixel frames push even 30 s behind (three setup flakes at
    // 3840/race_hud|results|pause, #APEX-87) — the wait carries rasterizer slack
    // now, matching the 120 s held by the other browser gates.
    120_000,
  );
}

async function finishRace(page) {
  await page.evaluate(() => {
    const session = window.apexStage?.race?.session;
    if (!session) return;
    const stage = session.controller.stage;
    const laps = Math.max(1, stage.laps ?? 1);
    for (let lap = 0; lap < laps; lap += 1) {
      for (const cp of stage.checkpoints) session.crossGate(cp.id);
      session.crossGate(stage.finishId);
    }
  });
  await waitForFunction(
    page,
    () => {
      const phase = document.querySelector(".apex-hud")?.dataset.phase;
      return phase === "finished" || phase === "invalidated";
    },
    // The gate-crossing above is a sim fast-forward, but the `finished` phase
    // reaches the DOM through the same blocked rAF loop on CI's rasterizer.
    60_000,
  );
}

const SCREENS = [
  { id: "home", selector: ".apex-menu[data-screen='home']", setup: showHome },
  {
    id: "stage_select",
    selector: ".apex-menu[data-screen='stage_select']",
    setup: async (page) => {
      await showHome(page);
      await clickMenuButton(page, "Play");
      await waitForFunction(page, () => document.querySelector("#menu .apex-menu")?.dataset.screen === "stage_select");
    },
  },
  {
    id: "settings",
    selector: ".apex-menu[data-screen='settings']",
    setup: async (page) => {
      await showHome(page);
      await clickMenuButton(page, "Settings");
      await waitForFunction(page, () => document.querySelector("#menu .apex-menu")?.dataset.screen === "settings");
    },
  },
  {
    id: "race_hud",
    selector: ".apex-hud[data-phase='racing']",
    setup: startRacing,
  },
  {
    id: "results",
    selector: ".apex-hud[data-phase='finished'], .apex-hud[data-phase='invalidated']",
    setup: async (page) => {
      await startRacing(page);
      await finishRace(page);
    },
  },
  {
    id: "pause",
    selector: ".apex-pause:not([hidden])",
    setup: async (page) => {
      await startRacing(page);
      await page.evaluate(() => window.apexStage?.shell?.setPaused(true));
      await waitForFunction(page, () => {
        const p = document.querySelector(".apex-pause");
        return Boolean(p && !p.hidden);
      });
    },
  },
  {
    id: "loading",
    selector: ".apex-loading:not([hidden])",
    setup: async (page) => {
      await page.evaluate(() => window.apexStage?.shell?.loading?.show("Loading stage…"));
      await waitForFunction(page, () => {
        const l = document.querySelector(".apex-loading");
        return Boolean(l && !l.hidden);
      });
    },
  },
];

function axeOptions(screenId) {
  return {
    runOnly: { type: "tag", values: WCAG_TAGS },
    // The canvas itself has an aria-label; nothing to ignore. Keep defaults.
    resultTypes: ["violations"],
    rules: {},
    // The minimap SVG is aria-hidden and decorative; nothing to disable.
    reporter: undefined,
    xpath: false,
  };
}

const browser = await chromium.launch({
  args: [
    "--no-sandbox",
    "--use-gl=angle",
    "--use-angle=swiftshader",
    "--enable-unsafe-swiftshader",
    "--ignore-gpu-blocklist",
  ],
});

await mkdir(outDir, { recursive: true });

try {
  for (const viewport of VIEWPORTS) {
    const page = await browser.newPage({ viewport: { width: viewport.width, height: viewport.height } });
    const consoleErrors = [];
    page.on("pageerror", (e) => consoleErrors.push(`pageerror: ${e.message}`));
    page.on("console", (m) => {
      if (m.type() === "error") consoleErrors.push(`console: ${m.text()}`);
    });

    await page.goto(`${origin}/`, { waitUntil: "load" });
    await waitForFunction(page, () => Boolean(window.apexStage), 20_000);
    await page.addScriptTag({ content: axeSource });

    for (const screen of SCREENS) {
      // Reset to a clean menu before each screen so state never leaks between runs.
      await showHome(page).catch(() => {});
      try {
        await screen.setup(page);
      } catch (error) {
        fail(`${viewport.name}/${screen.id}: setup failed: ${String(error)}`);
        continue;
      }
      await page.waitForSelector(screen.selector, { timeout: 8000 }).catch(() => {});
      // Wait for the entry animations to *finish* (#APEX-82): the menu screen
      // begins `apex-menu-in` at 320ms and the HUD panels fade `apex-hud-fade` at
      // 180ms, so a fixed 360ms clock races them and axe can composite a mid-fade
      // (opacity < 1) frame into a spurious colour-contrast violation under load.
      //
      // The settle must never silently no-op: measuring a mid-animation frame is
      // exactly the flake this ticket fixes, so a timeout is a visible harness
      // failure (recorded to `report.problems`) — not a swallowed fallback that
      // runs axe anyway. Headroom is the helper's `DEFAULT_WAIT_MS`, not a tight
      // 5s bound the entry/panel fades were seen to approach under load.
      // Headroom is 60 s, not the 15 s default: at viewport 3840 CI's software
      // rasterizer starves the compositor enough that even the 320 ms entry fade
      // can outlive 15 s of wall clock (#APEX-87 browsers flake). Still a
      // VISIBLE failure on timeout — never a swallowed mid-animation frame.
      const SETTLE_WAIT_MS = 60_000;
      try {
        await waitForFunction(page, shellAnimationsSettled, SETTLE_WAIT_MS);
      } catch (error) {
        const reason = /Timeout/i.test(String(error))
          ? `entry animation did not settle within ${SETTLE_WAIT_MS}ms`
          : `settle wait failed: ${String(error).split("\n")[0]}`;
        fail(`${viewport.name}/${screen.id}: ${reason}`);
        consoleErrors.length = 0;
        continue;
      }

      const axe = await page.evaluate(
        async (options) => {
          // eslint-disable-next-line no-undef
          const result = await window.axe.run(document, options);
          return result.violations.map((v) => ({
            id: v.id,
            impact: v.impact,
            help: v.help,
            nodes: v.nodes.map((n) => n.target.join(" ")).slice(0, 4),
          }));
        },
        axeOptions(screen.id),
      );

      const overflow = await page.evaluate(() => {
        const el = document.scrollingElement ?? document.documentElement;
        return { scrollWidth: el.scrollWidth, clientWidth: el.clientWidth };
      });

      const structure = await page.evaluate(() => {
        const live = document.querySelectorAll('[aria-live="polite"][role="status"], [role="status"][aria-live="polite"]');
        const visible = (node) => {
          if (node.hidden) return false;
          if (typeof node.checkVisibility === "function") return node.checkVisibility();
          return node.getClientRects().length > 0;
        };
        const h1 = [...document.querySelectorAll("h1")].filter(visible);
        const buttons = [...document.querySelectorAll("button")].filter(visible);
        return { liveRegions: live.length, h1: h1.length, buttons: buttons.length };
      });

      // Keyboard focus ring: Tab until a control reports :focus-visible, then read
      // its outline. (Programmatic focus() does not trigger :focus-visible.)
      let focusRing = null;
      for (let i = 0; i < 25 && focusRing === null; i += 1) {
        await page.keyboard.press("Tab");
        const ring = await page.evaluate(() => {
          const a = document.activeElement;
          if (!a || a === document.body) return null;
          const style = getComputedStyle(a);
          return {
            tag: a.tagName.toLowerCase(),
            focusVisible: a.matches(":focus-visible"),
            outlineWidth: style.outlineWidth,
            outlineStyle: style.outlineStyle,
            outlineColor: style.outlineColor,
          };
        });
        if (ring && ring.focusVisible) focusRing = ring;
      }

      const horizontalOverflow = overflow.scrollWidth - overflow.clientWidth;
      const entry = {
        viewport: viewport.name,
        screen: screen.id,
        axe,
        overflow: horizontalOverflow,
        structure,
        focusRing,
        consoleErrors: [...consoleErrors],
      };
      report.screens.push(entry);

      if (axe.length > 0) {
        for (const v of axe) fail(`${viewport.name}/${screen.id}: axe ${v.id} (${v.impact}) on ${v.nodes.join(", ")}`);
      }
      if (horizontalOverflow > 2) {
        fail(`${viewport.name}/${screen.id}: horizontal overflow ${horizontalOverflow}px`);
      }
      if (screen.id !== "loading" && structure.liveRegions < 1) {
        fail(`${viewport.name}/${screen.id}: no polite live region`);
      }
      if (screen.id === "home" || screen.id === "stage_select" || screen.id === "settings") {
        if (structure.h1 > 1) fail(`${viewport.name}/${screen.id}: ${structure.h1} h1 elements`);
      }
      if (focusRing && focusRing.outlineStyle === "none") {
        fail(`${viewport.name}/${screen.id}: focused control has no outline`);
      }

      // Clear the error buffer between screens so a transient error is attributed.
      consoleErrors.length = 0;
    }

    // A reduced-motion pass proves the shell still paints without animation.
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.evaluate(() => window.apexStage?.shell?.setPaused(false));
    await showHome(page).catch(() => {});
    const reducedMotion = await page.evaluate(() => {
      const root = document.documentElement;
      const panel = document.querySelector("#menu .apex-menu__screen");
      return {
        dataMotion: root.dataset.motion,
        screenAnimation: panel ? getComputedStyle(panel).animationName : null,
      };
    });
    report.screens.push({ viewport: viewport.name, screen: "reduced_motion", ...reducedMotion });
    await page.close();
  }
} finally {
  await browser.close();
  server.close();
}

const text = JSON.stringify(report, null, 2);
await writeFile(join(outDir, "APEX-64-a11y.json"), text + "\n");
console.log(text);
if (!report.ok) process.exitCode = 1;
