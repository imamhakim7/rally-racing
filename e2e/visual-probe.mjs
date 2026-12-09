// Shared browser-side visual probe for the deployed build (#APEX-78).
//
// Asserts, DURING a Race-vs-CPU run, that the active vs-CPU scene carries the
// delivered art — not the procedural fallback:
//
//   * every car mesh (player + N CPU) holds the hero material split
//     (paint + glass + tyre/rim, livery present), and
//   * the one shared world's ground material holds the biome texture + normal map
//     (a `map`/`normalMap`, not the flat untextured fallback).
//
// Self-contained (no closure over Node state) so it can be passed straight to
// `page.evaluate(probeVsCpuVisuals)` from any Playwright gate or evidence script.
export function probeVsCpuVisuals() {
  const scene = window.apexStage?.vsCpu;
  if (!scene) return null;

  const readMaterialNames = (root) => {
    const names = new Set();
    let meshCount = 0;
    root.traverse((object) => {
      if (!object.isMesh) return;
      meshCount += 1;
      const material = object.material;
      if (Array.isArray(material)) {
        for (const entry of material) if (entry && entry.name) names.add(entry.name);
      } else if (material && material.name) {
        names.add(material.name);
      }
    });
    return { names, meshCount };
  };

  const cars = (scene.carMeshes ?? []).map((car) => {
    const { names, meshCount } = readMaterialNames(car);
    return {
      meshCount,
      paint: names.has("paint"),
      glass: names.has("glass"),
      tyre: names.has("tyre"),
      rim: names.has("rim"),
      livery: names.has("livery"),
    };
  });

  const terrain = scene.world?.terrain?.mesh?.material ?? null;
  const road = scene.world?.road?.material ?? null;

  const result = {
    carCount: cars.length,
    cars,
    allCarsHero:
      cars.length > 0 &&
      cars.every((c) => c.paint && c.glass && c.livery && (c.tyre || c.rim)),
    terrainMap: terrain?.map != null,
    terrainNormal: terrain?.normalMap != null,
    roadMap: road?.map != null,
    heroCarLoaded: window.apexAssetUsage?.heroCarLoaded ?? false,
    groundTextures: window.apexAssetUsage?.groundTextures ?? [],
  };
  result.ok = result.allCarsHero && result.terrainMap && result.terrainNormal;
  return result;
}
