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

// Anisotropy probe (#APEX-80): read the per-texture anisotropy off the live
// terrain/road materials plus the GPU max and the active preset cap, so an
// evidence run can prove the declared cap is actually applied (and not left at
// three.js's default 1) without a GPU-side readback of the sampler state.
export function probeTerrainAnisotropy() {
  const scene = window.apexStage?.vsCpu;
  const renderer = window.apexStage?.app?.renderer?.raw ?? null;
  const gpuMax = renderer ? renderer.capabilities.getMaxAnisotropy() : null;
  const preset = window.apexStage?.app?.renderer?.quality ?? window.apexStage?.quality ?? null;
  const cap = preset?.anisotropy ?? null;

  const terrain = scene?.world?.terrain?.mesh?.material ?? null;
  const road = scene?.world?.road?.material ?? null;

  return {
    gpuMax,
    presetCap: cap,
    terrainMap: terrain?.map?.anisotropy ?? null,
    terrainNormal: terrain?.normalMap?.anisotropy ?? null,
    roadMap: road?.map?.anisotropy ?? null,
    roadNormal: road?.normalMap?.anisotropy ?? null,
  };
}

// Evidence hook (#APEX-80): set every bound ground texture's anisotropy in place
// (and force a re-upload) so a "before" frame can reproduce the bug (anisotropy
// 1) against the same build's "after" frame without a separate bundle.
export function setTerrainAnisotropy(value) {
  const scene = window.apexStage?.vsCpu;
  const terrain = scene?.world?.terrain?.mesh?.material ?? null;
  const road = scene?.world?.road?.material ?? null;
  let writes = 0;
  for (const material of [terrain, road]) {
    for (const key of ["map", "normalMap"]) {
      const texture = material?.[key];
      if (texture) {
        texture.anisotropy = value;
        texture.needsUpdate = true;
        writes += 1;
      }
    }
  }
  return writes;
}
