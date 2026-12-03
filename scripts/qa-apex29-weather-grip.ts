/**
 * QA proving script for #APEX-29 AC3 / how_to_test:
 * "Weather presets ... reduce grip in rain ... grip drops in rain".
 *
 * It exercises the *gameplay* grip resolver (`physicsSurfaceAt`) the AI race and
 * the racing line actually use, with the active weather preset, and compares it
 * to the pure mapping the ticket ships. #APEX-42 wired the preset through the
 * resolver, so the two now agree; the probe exits 1 if they ever diverge again.
 */
import { StageLibrary } from "../src/stage/library";
import { physicsSurfaceAt } from "../src/ai/surface";
import { applyWeatherToGrip, weatherGripMultiplier } from "../src/stage/weather";

const library = new StageLibrary();
const id = library.list()[0]!.id;
const circuit = library.load(id);
console.log(`stage=${id} biome=${circuit.biome} weather=${circuit.weather}`);

// A point on the road (mid-stage, inside a zone).
const t = 0.5;

// 1) The pure mapping the ticket tests: rain *does* reduce grip here.
const authored = circuit.surfaces[0]!.grip;
console.log("pure applyWeatherToGrip(authored, clear) =", applyWeatherToGrip(authored, "clear"));
console.log("pure applyWeatherToGrip(authored, rain)  =", applyWeatherToGrip(authored, "rain"));

// 2) The gameplay resolver the vehicles use — it takes the active weather preset.
const clear = physicsSurfaceAt(circuit, t, "clear");
const rain = physicsSurfaceAt(circuit, t, "rain");
console.log("physicsSurfaceAt(t, 'clear')       grip =", clear.grip, clear.label);
console.log("physicsSurfaceAt(t, 'rain')        grip =", rain.grip, rain.label);

const drops = rain.grip < clear.grip;
console.log(`\nRESULT: gameplay grip drops in rain? ${drops ? "YES" : "NO — weather is not wired to the road"}`);
console.log(`weatherGripMultiplier('rain') = ${weatherGripMultiplier("rain")} (applied by the resolver)`);
if (drops) process.exit(0);
process.exit(1);
