/**
 * Public surface of the stage subsystem.
 *
 * Consumers should import from here: `StageLibrary` to enumerate stages,
 * `createStageScene` to render one, and the pure helpers when they need the
 * resolved data (race loop, HUD, physics, pace notes).
 */
export type {
  Biome,
  CheckpointSpec,
  ContainableVehicle,
  Containment,
  ContainmentDef,
  ContainmentResult,
  FoliageBuild,
  FoliageDef,
  FoliageKind,
  FoliageSpecies,
  FoliageStats,
  FoliageStyle,
  GateSpec,
  MinimapSpec,
  PropClass,
  PropClassSpec,
  PropStats,
  PropsBuild,
  PropsDef,
  PropsStyle,
  PropsTier,
  RaceStageShape,
  ResolvedGate,
  ResolvedSurfaceSpan,
  RoadDef,
  SplineDef,
  SplinePoint,
  StageCircuit,
  StageWorld,
  StartSpec,
  SurfaceSpec,
  SurfaceType,
  TerrainAppearance,
  TerrainBuild,
  TerrainDef,
  TerrainStats,
  Vec2,
  Vec3,
  WeatherPreset,
} from "./types";
export { BIOMES, FOLIAGE_KINDS, PROP_CLASSES, SURFACE_TYPES, WEATHER_PRESETS } from "./types";

export { StageValidationError, formatStageError, type StageIssue, type StageIssueCode } from "./errors";
export { StageSchema, SUPPORTED_SCHEMA_VERSION, type Schema } from "./schema";
export { validateStage, DEFAULT_MINIMAP_COLOR } from "./validate";
export { loadStage, parseStage } from "./loader";
export {
  StageLibrary,
  collectBundledStages,
  type StageCatalogEntry,
  type StageSource,
} from "./library";
export {
  detectCorners,
  normaliseMinimap,
  projectSplineToMinimap,
  sampleSpline,
  CIRCUIT_TARGET_LENGTH_M,
  type Corner,
  type SampledSpline,
} from "./spline";
export { buildRoadGeometry, resolveSurfaceSpans, surfaceAt, SURFACE_COLORS } from "./road";
export {
  BIOME_TERRAIN,
  TERRAIN_BUDGET,
  buildTerrain,
  checkTerrainBudget,
  terrainGrid,
  terrainLighting,
  terrainSections,
  terrainStats,
  type TerrainBudgetReport,
  type TerrainLighting,
  type TimeOfDay,
} from "./terrain";
export {
  FOLIAGE_BUDGET,
  FOLIAGE_GEOMETRY,
  FOLIAGE_STYLE,
  FOLIAGE_TRIANGLES,
  buildFoliage,
  checkFoliageBudget,
  foliageDensity,
  foliageStats,
  foliageStyle,
  planFoliage,
  type FoliagePlan,
} from "./foliage";
export {
  NATURE_BUDGET,
  checkNatureBudget,
  type NatureBudgetReport,
} from "./budget";
export {
  PROP_GEOMETRY,
  PROPS_BUDGET,
  PROPS_STYLE,
  PROP_TRIANGLES,
  buildProps,
  checkPropsBudget,
  planProps,
  propImpostorGeometry,
  propsDensity,
  propsStats,
  type PropsPlan,
} from "./props";
export {
  SKY_KEYFRAMES,
  TIME_FRACTIONS,
  createSkyRig,
  nearestTimeOfDay,
  skyState,
  timeOfDayFraction,
  type ColorTuple,
  type SkyRig,
  type SkyRigOptions,
  type SkyState,
  type TimeOfDaySpec,
} from "./sky";
export {
  WEATHER,
  applyWeatherToGrip,
  isWeatherPreset,
  weatherGripMultiplier,
  type WeatherPresetState,
} from "./weather";
export { createContainment, DEFAULT_CONTAINMENT_SHOULDER } from "./containment";
export { resolveMinimapPath, toSvgPath, type MinimapPath } from "./minimap";
export { buildStageWorld, disposeStageWorld } from "./world";
export { toRaceStage, toStageDefinition, toRaceGates, DEFAULT_CLOSED_LOOP_LAPS } from "./race-adapter";
export {
  createStageScene,
  type StagePlayer,
  type StagePlayerContext,
  type DriveCarry,
  type StageSceneHandle,
  type StageSceneOptions,
} from "./scene";
