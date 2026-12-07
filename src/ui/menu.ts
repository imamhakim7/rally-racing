/**
 * The game menus (#APEX-11, restyled #APEX-64): home, stage select and settings.
 *
 * A canvas-independent DOM overlay (epic principle 1) that paints pure view
 * models (`menu-model.ts`) and owns only navigation/focus — never race state.
 * The three-action flow lives here: `home → Play → select card → Race`.
 *
 * #APEX-64 recasts it as the "Night Stage" shell: shared design tokens
 * (`tokens.ts`), a condensed wordmark, a hazard-stripe accent, glass panels that
 * let the live world read through, and an entry sweep that collapses under
 * reduced motion. The live car/world is the backdrop — the root is transparent
 * apart from a scrim + vignette, so the menu never masks the game behind it.
 *
 * Accessibility baseline: real buttons, labelled controls, `aria-pressed` on the
 * active stage card, a polite live region for screen/selection changes, visible
 * `:focus-visible` outlines, and reduced-motion when requested. Full remapping and
 * the WCAG audit are #APEX-12; the shell audit is #APEX-64.
 */
import type { StageCatalogEntry } from "../stage";
import {
  difficultyTierChoices,
  homeMenuContent,
  raceModes,
  settingsView,
  stageCards,
  type RaceMode,
} from "./menu-model";
import type { DifficultyTier } from "../ai/difficulty";
import { ensureShellTokens } from "./tokens";
import {
  REDUCED_MOTION_PREFERENCES,
  type GamePreferences,
  type GameSettings,
  type ReducedMotionPreference,
} from "../input/settings";

export type MenuScreen = "home" | "stage_select" | "settings";

export interface MenuHandlers {
  /** A stage card was chosen (load it into the background scene). */
  onStageSelected(stageId: string): void;
  /** The Race button was pressed for the selected stage (Time Trial mode). */
  onRace(stageId: string): void;
  /** The Race button was pressed with mode "Race vs CPU" and a difficulty. */
  onRaceVsCpu(stageId: string, tier: DifficultyTier): void;
  /** Settings changed — persist them. */
  onSettingsChange(settings: GameSettings): void;
  /** The player asked for the tutorial. */
  onTutorial(): void;
}

export interface MenuHandle {
  readonly element: HTMLElement;
  readonly screen: MenuScreen;
  /** The currently selected stage id, or null before any selection. */
  readonly selectedId: string | null;
  /** The selected play mode on the stage-select screen. */
  readonly mode: RaceMode;
  /** The selected difficulty tier (used by Race vs CPU). */
  readonly tier: DifficultyTier;
  showScreen(screen: MenuScreen): void;
  /** Replace the settings snapshot (e.g. after the tutorial sets `tutorialSeen`). */
  setSettings(settings: GameSettings): void;
  /** Clear any selection and return to the home screen (navigation hygiene, L2). */
  reset(): void;
  dispose(): void;
}

export const MENU_STYLE = `
.apex-menu, .apex-menu * { box-sizing: border-box; }
.apex-menu {
  position: fixed; inset: 0; z-index: 20; display: grid;
  padding: calc(var(--gutter) + var(--safe-t)) var(--gutter) calc(var(--gutter) + var(--safe-b));
  overflow: auto;
  background: var(--apex-scrim);
  background-image: var(--apex-grad-vignette);
}
.apex-menu[hidden] { display: none !important; }
/* Centre a screen when it fits; stack it below the safe area when it overflows, so a
   tall menu (the stage select on a phone) can never clip its header above the
   viewport (#APEX-66). */
.apex-menu__screen { width: min(100%, var(--maxw-shell)); margin: auto; }
.apex-menu__screen[hidden] { display: none !important; }
.apex-menu__screen {
  animation: apex-menu-in var(--dur-slow) var(--ease-swift) both;
}
@keyframes apex-menu-in {
  from { opacity: 0; transform: translateY(14px); }
  to { opacity: 1; transform: none; }
}
.apex-menu h1, .apex-menu h2, .apex-menu .apex-menu__tagline { margin: 0; }

/* Home hero ---------------------------------------------------------------- */
.apex-menu__hero {
  width: min(100%, 720px);
  display: grid; gap: var(--space-4);
  background: var(--apex-glass);
  border: 1px solid var(--apex-hairline);
  border-radius: var(--radius-lg);
  padding: clamp(24px, 4vw, 48px);
  box-shadow: var(--shadow-2);
  backdrop-filter: blur(10px);
}
.apex-stripe {
  width: 96px; height: 8px; border-radius: 2px;
  background: var(--apex-grad-stripe);
  box-shadow: 0 0 18px rgba(255, 179, 71, 0.25);
}
.apex-menu__title {
  font-family: var(--apex-font-display);
  text-transform: uppercase;
  font-weight: 800;
  letter-spacing: 0.16em;
  line-height: 0.98;
  font-size: var(--fs-4xl);
  text-shadow: 0 2px 24px rgba(0, 0, 0, 0.55);
}
.apex-menu__title em {
  font-style: normal; color: var(--apex-amber);
}
.apex-menu__tagline {
  color: var(--apex-muted); font-size: var(--fs-sm);
  letter-spacing: 0.14em; text-transform: uppercase;
}
.apex-menu__actions { display: flex; flex-wrap: wrap; gap: var(--space-3); align-items: center; }
.apex-menu__first-run {
  margin: var(--space-2) 0 0; color: var(--apex-muted); font-size: var(--fs-xs);
  max-width: 56ch; line-height: 1.6;
}
.apex-menu__first-run[hidden] { display: none !important; }
.apex-menu__footer {
  width: min(100%, 720px); margin-top: var(--space-4);
  display: flex; flex-wrap: wrap; gap: var(--space-3); justify-content: space-between;
  color: var(--apex-muted); font-size: var(--fs-2xs); letter-spacing: 0.1em;
  text-transform: uppercase;
}

/* Stage select ------------------------------------------------------------- */
.apex-menu__header {
  display: flex; align-items: baseline; justify-content: space-between; gap: var(--space-4);
  flex-wrap: wrap; margin-bottom: var(--space-5);
}
.apex-menu__header h2 {
  font-family: var(--apex-font-display); text-transform: uppercase;
  letter-spacing: 0.12em; font-size: var(--fs-2xl); font-weight: 800;
}
.apex-cards {
  display: grid; gap: var(--space-3);
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 240px), 1fr));
  margin: 0 0 var(--space-5);
}
.apex-card {
  text-align: left; cursor: pointer; font: inherit; color: var(--apex-fg);
  background: var(--apex-glass); border: 1px solid var(--apex-hairline);
  border-radius: var(--radius-md); padding: var(--space-4);
  display: grid; gap: var(--space-1);
  transition: border-color var(--dur-fast) var(--ease-out),
    transform var(--dur-fast) var(--ease-out), background var(--dur-fast) var(--ease-out);
}
.apex-card:hover { border-color: var(--apex-accent); transform: translateY(-2px); }
.apex-card[aria-pressed="true"] {
  border-color: var(--apex-good);
  background: linear-gradient(180deg, rgba(110, 231, 160, 0.12), var(--apex-glass));
  box-shadow: inset 0 0 0 2px rgba(110, 231, 160, 0.5);
}
.apex-card__name {
  font-family: var(--apex-font-display); text-transform: uppercase;
  letter-spacing: 0.06em; font-size: var(--fs-lg); font-weight: 800;
}
.apex-card__meta { color: var(--apex-muted); font-size: var(--fs-xs); }
.apex-card__difficulty { color: var(--apex-amber); letter-spacing: 0.12em; font-size: var(--fs-xs); }
.apex-cards__empty {
  grid-column: 1 / -1; color: var(--apex-muted); padding: var(--space-5);
  border: 1px dashed var(--apex-hairline-strong); border-radius: var(--radius-md); text-align: center;
}
.apex-cards__empty[hidden] { display: none !important; }

/* Race mode + difficulty (#APEX-63) ----------------------------------------- */
.apex-modes { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: var(--space-3); margin: 0 0 var(--space-4); }
.apex-mode {
  text-align: left; cursor: pointer; font: inherit; color: var(--apex-fg);
  background: var(--apex-glass); border: 1px solid var(--apex-hairline);
  border-radius: var(--radius-md); padding: var(--space-3) var(--space-4);
  display: grid; gap: var(--space-1);
}
.apex-mode:hover { border-color: var(--apex-accent); }
.apex-mode[aria-pressed="true"] { border-color: var(--apex-good); box-shadow: inset 0 0 0 2px rgba(110,231,160,.5); }
.apex-mode__label { font-weight: 700; }
.apex-mode__desc { color: var(--apex-muted); font-size: var(--fs-xs); }
.apex-difficulty { display: flex; align-items: center; gap: var(--space-3); flex-wrap: wrap; margin: 0 0 var(--space-5); }
.apex-difficulty label { font-weight: 700; }
.apex-difficulty select { font: inherit; color: var(--apex-fg); background: var(--apex-glass); border: 1px solid var(--apex-hairline); border-radius: var(--radius-sm); padding: var(--space-2) var(--space-3); }
.apex-difficulty[hidden] { display: none !important; }

/* Settings ----------------------------------------------------------------- */
.apex-settings { display: grid; gap: var(--space-5); max-width: 540px; }
.apex-setting { display: grid; gap: var(--space-1); }
.apex-setting label { font-weight: 700; }
.apex-setting input[type="range"] { width: 100%; accent-color: var(--apex-accent); min-height: 32px; }
.apex-setting .apex-hint { color: var(--apex-muted); font-size: var(--fs-2xs); }

/* Screen-reader live region ------------------------------------------------- */
.apex-menu__sr {
  position: absolute; width: 1px; height: 1px; margin: -1px; padding: 0;
  overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; border: 0;
}

html[data-motion="reduced"] .apex-menu__screen { animation: none !important; }
@media (prefers-reduced-motion: reduce) {
  .apex-menu__screen { animation: none !important; }
  .apex-card:hover { transform: none; }
}
@media (max-width: 480px) {
  .apex-menu__actions .apex-btn { flex: 1 1 100%; }
}
`;

function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  className?: string,
  text?: string,
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

export function mountMenu(
  host: HTMLElement,
  entries: readonly StageCatalogEntry[],
  initialSettings: GameSettings,
  handlers: MenuHandlers,
): MenuHandle {
  ensureShellTokens(document);
  const style = el("style");
  style.textContent = MENU_STYLE;

  const root = el("div", "apex-menu apex-shell");
  root.setAttribute("data-testid", "apex-menu");

  const sr = el("div", "apex-menu__sr");
  sr.setAttribute("role", "status");
  sr.setAttribute("aria-live", "polite");
  sr.setAttribute("aria-atomic", "true");

  // ---- Home ---------------------------------------------------------------
  const home = el("section", "apex-menu__screen");
  home.setAttribute("aria-label", "Main menu");
  const content = homeMenuContent();
  const hero = el("div", "apex-menu__hero");
  const stripe = el("div", "apex-stripe");
  stripe.setAttribute("aria-hidden", "true");
  const title = el("h1", "apex-menu__title");
  // Two-tone wordmark: the second word is the warm accent. Built from text nodes
  // (never innerHTML) so the XSS-safe invariant holds.
  title.append(document.createTextNode("APEX "));
  const accentWord = el("em", undefined, "RALLY");
  title.append(accentWord);
  const tagline = el("p", "apex-menu__tagline", content.tagline);
  const homeActions = el("div", "apex-menu__actions");
  const play = el("button", "apex-btn apex-btn--primary", content.playLabel);
  play.type = "button";
  play.setAttribute("data-autofocus", "");
  const tutorial = el("button", "apex-btn secondary", content.tutorialLabel);
  tutorial.type = "button";
  const settingsBtn = el("button", "apex-btn secondary", content.settingsLabel);
  settingsBtn.type = "button";
  homeActions.append(play, tutorial, settingsBtn);
  const firstRun = el(
    "p",
    "apex-menu__first-run",
    "First time? The tutorial walks you through accelerate, brake, handbrake and steering.",
  );
  firstRun.setAttribute("role", "note");
  hero.append(stripe, title, tagline, homeActions, firstRun);
  const homeFooter = el("div", "apex-menu__footer");
  const hint = el("span", undefined, "Keyboard · Gamepad · Touch");
  const version = el("span", undefined, "Apex Rally");
  homeFooter.append(hint, version);
  home.append(hero, homeFooter);

  // ---- Stage select -------------------------------------------------------
  const select = el("section", "apex-menu__screen");
  select.setAttribute("aria-label", "Stage select");
  select.hidden = true;
  const selectHeader = el("div", "apex-menu__header");
  const selectTitle = el("h2", undefined, "Choose a stage");
  const selectBack = el("button", "apex-btn secondary", "Back");
  selectBack.type = "button";
  selectHeader.append(selectTitle, selectBack);
  const cardsHost = el("div", "apex-cards");
  cardsHost.setAttribute("role", "group");
  cardsHost.setAttribute("aria-label", "Stages");
  const emptyCards = el("p", "apex-cards__empty", "No stages are installed yet.");
  emptyCards.hidden = true;

  // ---- Mode + difficulty (part of stage select) --------------------------
  const modesHost = el("div", "apex-modes");
  modesHost.setAttribute("role", "group");
  modesHost.setAttribute("aria-label", "Race mode");
  const modeButtons: { id: RaceMode; button: HTMLButtonElement }[] = [];
  for (const mode of raceModes()) {
    const button = el("button", "apex-mode");
    button.type = "button";
    button.dataset.mode = mode.id;
    button.setAttribute("aria-pressed", mode.id === "time-trial" ? "true" : "false");
    button.append(el("span", "apex-mode__label", mode.label), el("span", "apex-mode__desc", mode.description));
    button.addEventListener("click", () => chooseMode(mode.id));
    modesHost.append(button);
    modeButtons.push({ id: mode.id, button });
  }

  const difficultyField = el("div", "apex-difficulty");
  const difficultyLabel = el("label", undefined, "Difficulty");
  difficultyLabel.htmlFor = "apex-mode-difficulty";
  const difficulty = el("select");
  difficulty.id = "apex-mode-difficulty";
  for (const tier of difficultyTierChoices()) {
    const option = el("option");
    option.value = tier.id;
    option.textContent = tier.label;
    difficulty.append(option);
  }
  difficultyField.append(difficultyLabel, difficulty);
  difficultyField.hidden = true; // shown only for Race vs CPU

  const selectActions = el("div", "apex-menu__actions");
  const race = el("button", "apex-btn apex-btn--primary", "Race");
  race.type = "button";
  race.disabled = true;
  selectActions.append(race);
  select.append(selectHeader, cardsHost, emptyCards, modesHost, difficultyField, selectActions);

  const cards: { id: string; button: HTMLButtonElement }[] = [];
  for (const card of stageCards(entries)) {
    const button = el("button", "apex-card");
    button.type = "button";
    button.dataset.stageId = card.id;
    button.setAttribute("aria-pressed", "false");
    const name = el("span", "apex-card__name", card.name);
    const meta = el("span", "apex-card__meta", `${card.biome} · ${card.lengthText}`);
    const diff = el("span", "apex-card__difficulty", `${card.difficultyGlyph} ${card.difficultyText}`);
    button.append(name, meta, diff);
    button.addEventListener("click", () => chooseStage(card.id));
    cardsHost.append(button);
    cards.push({ id: card.id, button });
  }
  emptyCards.hidden = cards.length > 0;

  // ---- Settings -----------------------------------------------------------
  const settingsScreen = el("section", "apex-menu__screen");
  settingsScreen.setAttribute("aria-label", "Settings");
  settingsScreen.hidden = true;
  const settingsHeader = el("div", "apex-menu__header");
  const settingsTitle = el("h2", undefined, "Settings");
  const settingsBack = el("button", "apex-btn secondary", "Back");
  settingsBack.type = "button";
  settingsHeader.append(settingsTitle, settingsBack);

  const settingsForm = el("div", "apex-settings");

  const volumeField = el("div", "apex-setting");
  const volumeLabel = el("label", undefined, "Master volume");
  volumeLabel.htmlFor = "apex-setting-volume";
  const volume = el("input");
  volume.type = "range";
  volume.id = "apex-setting-volume";
  volume.min = "0";
  volume.max = "100";
  volume.step = "1";
  const volumeValue = el("span", "apex-hint", "");
  volumeField.append(volumeLabel, volume, volumeValue);

  const voiceField = el("div", "apex-setting");
  const voiceRow = el("label");
  voiceRow.htmlFor = "apex-setting-voice";
  const voice = el("input");
  voice.type = "checkbox";
  voice.id = "apex-setting-voice";
  const voiceText = el("span", undefined, " Co-driver voice");
  voiceRow.append(voice, voiceText);
  const voiceHint = el("span", "apex-hint", "Read pace notes aloud during a stage.");
  voiceField.append(voiceRow, voiceHint);

  const motionField = el("div", "apex-setting");
  const motionLabel = el("label", undefined, "Reduce motion");
  motionLabel.htmlFor = "apex-setting-motion";
  const motion = el("select");
  motion.id = "apex-setting-motion";
  for (const pref of REDUCED_MOTION_PREFERENCES) {
    const option = el("option");
    option.value = pref;
    option.textContent = pref === "auto" ? "Auto (follow system)" : pref === "on" ? "On" : "Off";
    motion.append(option);
  }
  const motionHint = el("span", "apex-hint", "Disable menu, HUD and camera motion.");
  motionField.append(motionLabel, motion, motionHint);

  settingsForm.append(volumeField, voiceField, motionField);
  settingsScreen.append(settingsHeader, settingsForm);

  root.append(style, sr, home, select, settingsScreen);
  host.append(root);

  // ---- State --------------------------------------------------------------
  let currentScreen: MenuScreen = "home";
  let selectedId: string | null = null;
  let mode: RaceMode = "time-trial";
  let settings: GameSettings = initialSettings;

  function setReducedMotion(): void {
    root.classList.toggle("reduced-motion", settings.accessibility.reducedMotion === "on");
  }

  function announce(message: string): void {
    sr.textContent = message;
  }

  function showScreen(screen: MenuScreen): void {
    currentScreen = screen;
    home.hidden = screen !== "home";
    select.hidden = screen !== "stage_select";
    settingsScreen.hidden = screen !== "settings";
    root.dataset.screen = screen;
    renderSettings();
    setReducedMotion();
    const target =
      screen === "stage_select"
        ? (selectedId && cards.find((c) => c.id === selectedId)?.button) || cards[0]?.button
        : screen === "settings"
          ? volume
          : play;
    target?.focus();
    announce(
      screen === "home"
        ? "Main menu."
        : screen === "stage_select"
          ? "Stage select. Choose a stage, then Race."
          : "Settings.",
    );
  }

  function chooseStage(id: string): void {
    selectedId = id;
    for (const card of cards) {
      card.button.setAttribute("aria-pressed", card.id === id ? "true" : "false");
    }
    race.disabled = false;
    handlers.onStageSelected(id);
    const name = entries.find((entry) => entry.id === id)?.name ?? id;
    announce(`Selected ${name}. Press Race to start.`);
  }

  function chooseMode(next: RaceMode): void {
    mode = next;
    for (const item of modeButtons) {
      item.button.setAttribute("aria-pressed", item.id === next ? "true" : "false");
    }
    difficultyField.hidden = next !== "vs-cpu";
    announce(
      next === "vs-cpu"
        ? "Race vs CPU. Choose a difficulty, then Race."
        : "Time Trial. Press Race to start.",
    );
  }

  function emitSettings(next: GameSettings, announceText: string): void {
    settings = next;
    handlers.onSettingsChange(settings);
    renderSettings();
    setReducedMotion();
    announce(announceText);
  }

  function withGame(patch: Partial<GamePreferences>): GameSettings {
    return { ...settings, game: { ...settings.game, ...patch } };
  }

  function withMotion(pref: ReducedMotionPreference): GameSettings {
    return {
      ...settings,
      accessibility: { ...settings.accessibility, reducedMotion: pref },
    };
  }

  function renderSettings(): void {
    const view = settingsView(settings);
    volume.value = String(view.volumePercent);
    volumeValue.textContent = `${view.volumePercent}%`;
    voice.checked = view.voice;
    motion.value = view.reducedMotion;
    // First-run gating: the callout disappears once the tutorial has been seen (AC5).
    firstRun.hidden = view.tutorialSeen;
  }

  function renderMode(): void {
    for (const item of modeButtons) {
      item.button.setAttribute("aria-pressed", item.id === mode ? "true" : "false");
    }
    difficultyField.hidden = mode !== "vs-cpu";
  }

  function setSettings(next: GameSettings): void {
    settings = next;
    renderSettings();
    setReducedMotion();
  }

  play.addEventListener("click", () => showScreen("stage_select"));
  tutorial.addEventListener("click", () => handlers.onTutorial());
  settingsBtn.addEventListener("click", () => showScreen("settings"));
  selectBack.addEventListener("click", () => showScreen("home"));
  settingsBack.addEventListener("click", () => showScreen("home"));
  race.addEventListener("click", () => {
    if (!selectedId) return;
    if (mode === "vs-cpu") {
      handlers.onRaceVsCpu(selectedId, difficulty.value as DifficultyTier);
    } else {
      handlers.onRace(selectedId);
    }
  });
  volume.addEventListener("input", () =>
    emitSettings(
      withGame({ volume: Number(volume.value) / 100 }),
      `Volume ${volume.value} percent.`,
    ),
  );
  voice.addEventListener("change", () =>
    emitSettings(withGame({ voice: voice.checked }), voice.checked ? "Voice on." : "Voice off."),
  );
  motion.addEventListener("change", () =>
    emitSettings(
      withMotion(motion.value as ReducedMotionPreference),
      `Reduced motion ${motion.value}.`,
    ),
  );

  const onKey = (event: KeyboardEvent): void => {
    if (event.key === "Escape" && currentScreen !== "home") showScreen("home");
  };
  root.addEventListener("keydown", onKey);

  renderSettings();
  setReducedMotion();
  root.dataset.screen = "home";

  function reset(): void {
    selectedId = null;
    for (const card of cards) card.button.setAttribute("aria-pressed", "false");
    mode = "time-trial";
    renderMode();
    race.disabled = true;
    showScreen("home");
  }

  return {
    element: root,
    get screen() {
      return currentScreen;
    },
    get selectedId() {
      return selectedId;
    },
    get mode() {
      return mode;
    },
    get tier() {
      return difficulty.value as DifficultyTier;
    },
    showScreen,
    setSettings,
    reset,
    dispose() {
      root.removeEventListener("keydown", onKey);
      root.remove();
    },
  };
}
