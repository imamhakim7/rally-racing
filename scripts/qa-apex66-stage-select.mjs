// #APEX-66 — phone stage-select header must sit below the safe area and not be
// overlapped by the persistent Settings pill; desktop must be unchanged.
//
//   bun run build && bun scripts/qa-apex66-stage-select.mjs
//
// Serves the built bundle and drives Play → stage select at 390×844 (phone) and
// 1440×900 (desktop). It asserts, in a real browser:
//   - the "Choose a stage" heading is fully visible (top at or below the safe-area
//     + gutter padding, bottom within the viewport);
//   - no persistent settsing affordance paints over the header (the floating
//     `.apex-settings-root` pill is hidden while the shell menu is open, and shown
//     again once racing);
//   - no uncaught page/console errors.
// Writes screenshots + a JSON report to docs/evidence/.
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

const VIEWPORTS = [
  { name: "phone-390x844", width: 390, height: 844, isMobile: true, hasTouch: true },
  { name: "desktop-1440x900", width: 1440, height: 900, isMobile: false, hasTouch: false },
];

const report = { ok: true, cases: [], problems: [] };
const fail = (message) => {
  report.ok = false;
  report.problems.push(message);
  console.error(`FAIL: ${message}`);
};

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

async function goStageSelect(page) {
  await showHome(page);
  await page.locator("#menu").getByRole("button", { name: "Play", exact: true }).click();
  await waitForFunction(
    page,
    () => document.querySelector("#menu .apex-menu")?.dataset.screen === "stage_select",
  );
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
    const page = await browser.newPage({
      viewport: { width: viewport.width, height: viewport.height },
      isMobile: viewport.isMobile,
      hasTouch: viewport.hasTouch,
    });
    const errors = [];
    page.on("pageerror", (e) => errors.push(`pageerror: ${e.message}`));
    page.on("console", (m) => {
      if (m.type() === "error") errors.push(`console: ${m.text()}`);
    });

    await page.goto(`${origin}/`, { waitUntil: "load" });
    await waitForFunction(page, () => Boolean(window.apexStage), 20_000);

    await goStageSelect(page);
    await page.waitForTimeout(400); // let the entry animation settle

    const shot = join(outDir, `APEX-66-stage-select-${viewport.name}.png`);
    await page.screenshot({ path: shot });

    // Measure the visible stage-select header and the persistent pill from one
    // authoritative pass inside the page.
    const measure = await page.evaluate(() => {
      const viewportHeight = window.innerHeight;
      const header = document.querySelector("#menu .apex-menu[data-screen='stage_select'] .apex-menu__header h2");
      const pill = document.querySelector(".apex-settings-root");
      const pillToggle = document.querySelector(".apex-settings__toggle");
      const headerRect = header ? header.getBoundingClientRect() : null;
      return {
        headerTop: headerRect ? headerRect.top : null,
        headerBottom: headerRect ? headerRect.bottom : null,
        headerVisible: headerRect ? headerRect.top >= 0 && headerRect.bottom <= viewportHeight : false,
        pillHidden: pill ? pill.hidden : null,
        pillToggleRect: pillToggle && !pill.hidden ? pillToggle.getBoundingClientRect() : null,
      };
    });

    const gutterMin = 12; // --gutter floor; safe-area-inset-top is 0 in headless.
    const entry = {
      viewport: viewport.name,
      headerTop: measure.headerTop,
      headerBottom: measure.headerBottom,
      headerVisible: measure.headerVisible,
      pillHidden: measure.pillHidden,
      belowSafeArea: measure.headerTop !== null && measure.headerTop >= gutterMin,
      errors: [...errors],
    };
    report.cases.push(entry);

    if (measure.headerTop === null) {
      fail(`${viewport.name}: stage-select header not found`);
    } else {
      if (measure.headerTop < 0) fail(`${viewport.name}: header clipped above the viewport (top ${measure.headerTop}px)`);
      if (measure.headerTop < gutterMin) fail(`${viewport.name}: header not below the safe area (top ${measure.headerTop}px)`);
      if (measure.headerBottom > viewport.height) {
        fail(`${viewport.name}: header bottom off-screen (${measure.headerBottom}px)`);
      }
    }
    if (measure.pillHidden !== true) {
      fail(`${viewport.name}: persistent Settings pill visible over the stage-select menu`);
    }
    if (measure.pillToggleRect) {
      fail(`${viewport.name}: persistent Settings pill still has geometry while the menu is open`);
    }
    if (errors.length > 0) {
      for (const e of errors) fail(`${viewport.name}: ${e}`);
    }

    // Prove the pill returns over the live race (the #APEX-12 surface stays reachable).
    await page.locator(".apex-card").first().click();
    await page.getByRole("button", { name: "Race", exact: true }).click();
    await waitForFunction(
      page,
      () => document.querySelector(".apex-hud")?.dataset.phase === "racing",
      15_000,
    );
    const racingPill = await page.evaluate(() => {
      const menu = document.querySelector("#menu .apex-menu");
      const pill = document.querySelector(".apex-settings-root");
      return { menuHidden: menu ? menu.hidden : null, pillHidden: pill ? pill.hidden : null };
    });
    if (racingPill.pillHidden !== false) {
      fail(`${viewport.name}: Settings pill hidden during the race (pause → Settings would be unreachable)`);
    }
    report.cases.push({ viewport: viewport.name, phase: "racing", ...racingPill });

    await page.close();
  }
} finally {
  await browser.close();
  server.close();
}

const text = JSON.stringify(report, null, 2);
await writeFile(join(outDir, "APEX-66-stage-select.json"), text + "\n");
console.log(text);
if (!report.ok) process.exitCode = 1;
