# Lessons

Engineering lessons that changed a rule in this repo. Keep them short and tie
each one to the ticket that paid for it.

## L1 — Prove a driving-AI change over a seed range, not a seed list (#APEX-27, #APEX-31)

The first ribbon-containment fix shipped with an eight-seed regression test. QA
then found `coastal-cliffs` seed 6186 still off the road; a later revision passed
all eight named seeds and leaked on 3112/6103/9483. CPU behaviour is chaotic in
the seed, so a fix is only proven by a sweep.

**Rule:** any change to the driver, the racing line or the surface coupling must
pass `bun scripts/qa-apex7-verify.ts` (10k seeds × every stage) before review.
`tests/ai-race-edge.test.ts` keeps a stratified 618-race sweep in the normal
suite. A named seed list is a supplement, never the gate.

## L2 — Containment and car-to-car spacing can conflict (#APEX-27, #APEX-32)

Making the pack yield harder (only the car behind brakes; wider block/avoid
bands; blending an away-steer in at close range) measured *worse* for containment
— 56 leaks and 605 window violations over 1800 races — and did not fix spacing
either (26 → 39 races under 2 m).

**Rule:** the ribbon is the hard constraint. Never trade a stage contract for
closer racing. Tune pack spacing with the same sweep as containment and the
finish window (L3), and keep the pre-existing gap visible on its own ticket
(#APEX-32) while it is fixed.

## L3 — Open a gap at the aim point, not with more steer or brake (#APEX-31)

Cars glued together in a bend cannot be separated from the command side. An
added away-steer saturates against the corner demand, and braking both cars (or
only the rear one) keeps them side by side: they slow together and stay 1.9 m
apart. Widening the emergency band on its own *did* recover the gap but cost the
finish window — `emergencyLateral: 3.0` gave 1574 window violations over 1800
races — and `emergencyLateral: 2.5` leaked 144 times. What works is a temporary
lateral shift of the pure-pursuit **aim point** away from the other car (≤1.6 m,
activation band 3.5 m), clamped so `edgeGuardBand` always remains between the
aim and the ribbon edge, with the emergency brake band at 2.52 m.

**Rule:** when the controller cannot satisfy a lateral constraint with steer or
brake, move the point it is pursuing. Never tune one of containment / finish
window / separation alone — measure all three over the same seed sweep, because
each knob trades directly against the other two.

## L4 — A DOM overlay's textContent must not own its stylesheet (#APEX-13)

The frame-budget overlay appended its `<style>` inside the root element and then
painted windows with `root.textContent = …`. The first window deleted the
stylesheet: the unit tests passed (they asserted the string and attributes), the
overlay was in the DOM, and the screenshot showed nothing — an unstyled line
below the 100vh canvas, outside the viewport.

**Rule:** a container that owns structural children (a stylesheet, a list of
rows, controls) gets its text written to a dedicated child, never to
`element.textContent`. Assert the structure survives a paint (the fake-DOM test
in `tests/frame-overlay.test.ts`), and run the browser gate for any overlay — a
unit test cannot see a deleted stylesheet.

## L5 — A percentile does not bound the tail (#APEX-44)

The perf gate asserted `p95 <= budget`, so a run with 3% of frames at 3× the
budget passed: the 97th percentile was 10 ms while ~3 of every 100 frames were
50 ms. The epic's tail rule ("no frame exceeds twice the budget for more than 1%
of frames") was therefore unverified even though every gate was green.

**Rule:** when a requirement names a *set* ("no more than N% of X over Y"), the
metric is a count and a ratio computed in the one summariser (`spikes`,
`spikeRatio`, `withinSpikeBudget`) — never inferred from a percentile, a mean or
a max. Assert a case that a passing p95 hides (the 97/3 sequence) so the blind
spot is pinned by a test, and report the ratio beside the percentile everywhere
the numbers are shown.

## L6 — An acceptance criterion names an observable; ship that observable (#APEX-43)

The epic asked the stats overlay for "draw calls and memory". The overlay reported
frame time, percentiles and the preset — real numbers, diligently tested — and
the AC was treated as met. QA read the AC literally and was right to: the two
named counters were absent, so a player diagnosing a slow frame could not tell a
fill-rate problem from a submission-count problem.

**Rule:** read an AC as a list of observables, not as a theme. If it says draw
calls and memory, the readout carries `renderer.info.render.calls`,
`renderer.info.memory.geometries` and `.textures`, in both the text and the data
attributes, and a browser gate asserts they are non-zero on the built bundle.
A proxy metric is a different requirement; change the AC first if it is the wrong
one, never silently substitute.

## L7 — A playable path needs a gate that boots *it* (#APEX-49)

The epic's core problem shipped because the integration tickets that would have
built the player car were cancelled (#APEX-1/#APEX-20/#APEX-22/#APEX-23/#APEX-25)
and nothing failed: the unit suite, the build and even the core-journey e2e stayed
green. The journey crossed its gates with the interim **keyboard harness**, so it
proved the race loop, not that the default route boots a car. "All gates green on
a build with no car" was the defect.

**Rule:** a promise about the *shipped* experience gets a built-bundle browser gate
that boots the real entry point and asserts the observable the user cares about —
here, `window.apexStage.player` exists, moves under throttle, and crosses an
in-world gate. Pair it with a recorded negative control (`--stub-car` must fail),
because a gate nobody has seen fail is indistinguishable from a gate that cannot
fail. When unrelated tickets are cancelled, the gate for their epic outcome is not
cancelled with them.

## L8 — Changing a shipped default invalidates the gates that pin it (#APEX-52, #APEX-56, #APEX-57)

Making the circuit a closed loop turned the default route's stage into a 3-lap run
and moved the first gate from ~92 m to ~349 m. Unit tests, `typecheck` and `build`
stayed green, and #APEX-52's own verification declared the cross-ticket regressions
resolved — but two **required** browser gates still encoded the old default: the
journey crossed the finish once (a single-lap harness) and the player-car autopilot
steered to the centreline tangent at the *nearest* sample (fine on a ~300 m sprint,
permanently pinned against the barrier on a 1744 m loop). Both went red on `main`
(#APEX-56, #APEX-57).

**Rule:** a change to a shipped **default** — the boot route, the default stage or
lap count, the track geometry — is not done until every required browser gate that
exercises that default is run and its fixture assumptions (lap count, step budget,
straight-vs-loop steering law) are re-checked in the *same* change. Green
unit/type/build is not evidence about the built entry point (see L7). The reminder:
run `xvfb-run -a bun run test:e2e` **and** `test:player-car` before claiming a
route/stage default is safe.

## L9 — A gate that measures a UI waits for the state it depends on, not a wall clock (#APEX-82)

`a11y:shell` measured each shell screen a fixed 360 ms after entry, then ran axe.
The entry is a CSS animation (`apex-menu-in` 320 ms, `apex-hud-fade` 180 ms), so
under load axe composited a mid-fade frame (`opacity < 1`) and reported a spurious
colour-contrast violation on a **different node every run** — the gate passed 8/9
runs and failed 1/9. A fixed clock is a race: it passes on an idle box and flakes
under load, and the failure is irreproducible per-node.

**Rule:** a browser gate/probe must wait for the *state it measures* (here "the
entry animation has finished": poll `document.getAnimations()` until every finite
animation/transition is `finished`/`idle`, ignoring `infinite` decorations), never
a `page.waitForTimeout`. Pin the predicate with a unit test over a mocked
`document` and a static scan that fails the suite if the fixed timeout returns,
and keep the negative control (a shortened clock still fails) so the gate is known
to be able to fail. The wait bound may never be silently swallowed
(`.catch(() => {})`): a discarded settle timeout runs the measure mid-animation
anyway — the exact flake the wait exists to prevent — with no signal; route it to
the report as a visible harness failure and give real headroom (`DEFAULT_WAIT_MS`,
not a tight bound the entry/panel fades were seen to approach).



## L10 — A gate certifies what ran, never what was configured (#APEX-87)

The AAA browser gate asserted `renderer.postFx` — the *pure config object* — and
each optional pass was built inside a bare `catch {}`. Three ways the gate stayed
green while the shipping pipeline did not exist: the config proved the table was
read, not that a pass CONSTRUCTED; a renamed three export made the constructor
throw into silence; and `constructor.name` (the obvious runtime check) is mangled
by the production minifier — the first run of the fixed gate printed
`have: $y, Vi, ir, …`. Separately, `frame-budget`'s `degradesToLow` was satisfied
**at boot** once CI's software rasterizer started on `low`: a governor check that
the environment already satisfies without the code doing anything certifies
nothing. The reviewer found the scene side worse than invisible — the runtime
step-down never reached the scene at all (zero shadows, orphan CSM lights),
because CI could never boot the tier that buys them.

**Rule:** a gate asserts the CONSTRUCTED artifact (the composer's live pass list,
names recorded at construction — not `constructor.name`, not the config object),
and fails on swallowed-optionality (optional `catch {}` becomes
`console.error` + the gate's console-error capture). Before trusting an
adaptive/transitional assertion, ask what the boot state already satisfies: if
the verdict can be true without a transition, FORCE the transition through the
production writer and assert both sides — the purchase (passes/cascades built)
and the teardown (freed) — so the gate measures the path, not the preset the CI
hardware happens to boot.

## L11 — A library's hidden per-frame pass is triggered by DATA, not by a preset flag (#APEX-87 R1)

**Class:** a quality preset that forgets a feature-cost lives *inside* a third-party
renderer and is invisible in our diff.

**Evidence:** the car glass carried `transmission: 0.3` on a `MeshPhysicalMaterial` at
every preset, including the Chromebook tier. In three.js, ANY material drawn with
`transmission > 0` makes the WebGLRenderer re-render the WHOLE scene into a transmission
render target that frame — a cost with no name in our preset table and no line in the
render loop. The platform reviewer measured it in the shipped bundle: 1.93 ms vs 0.30 ms
per tick at `?quality=low`, the single largest thing the "cheapest" preset was paying,
straight against AC2. Nothing in the suite could see it: the sim budget (`perf:smoke`)
times physics, not the render; the AAA gate asserts passes the composer builds, not
materials the scene draws.

**Rule:** every library feature that can silently purchase a per-frame pass gets a field
in the preset table — the ONE writer of the decision — and the tier that must not pay
sets it to zero. Then assert the trigger DATA, not the flag: a scene-wide traversal that
fails when any material at the cheap tier carries a value that arms a hidden pass (for
three: `transmission > 0`, clearcoat is fine — it costs no extra render). A material-level
predicate is airtight where a millisecond budget is noisy: the pass cannot exist unless
the data asks for it, so the teeth do not depend on CI hardware.

**R3 addendum (#APEX-87 R3):** the R1 fix covered the preset path and left the pass
armable anyway — `buildCarMesh`'s `transmission` option *defaulted to 0.3*, so every
caller that never passes a preset (attract `?race=`, the playable Race-vs-CPU — measured
again at low: 1.433 ms vs 0.65 ms/tick, 4 transmissive glasses) still armed it. A hidden
pass therefore has THREE writers to police: the table (per-tier value), the call sites
(thread the preset), and the DEFAULT (what a forgetting caller gets). The default must
be the CHEAP value — expensive behaviour is opt-in, never the accident of an omitted
argument — and the cheap-tier assertion must traverse EVERY consumer of the trigger
data, not just the preset-aware one. A doc-comment that describes the old default is
part of the defect: when the mechanism inverts, update the comment in the same commit.
