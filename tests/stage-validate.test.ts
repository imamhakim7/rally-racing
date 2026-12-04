import { describe, expect, it } from "vitest";
import { StageValidationError } from "../src/stage/errors";
import { parseStage } from "../src/stage/loader";
import { validateStage } from "../src/stage/validate";
import { clone, makeStageDocument } from "./stage-fixtures";

function expectError(doc: unknown, source = "test.json"): StageValidationError {
  try {
    validateStage(doc, source);
  } catch (error) {
    expect(error).toBeInstanceOf(StageValidationError);
    return error as StageValidationError;
  }
  throw new Error("expected validateStage to throw");
}

describe("stage validation", () => {
  it("accepts a valid stage and applies documented defaults (AC1)", () => {
    const doc = clone(makeStageDocument());
    delete (doc as Record<string, unknown>).difficulty;
    delete ((doc as Record<string, unknown>).road as Record<string, unknown>).sampleStep;
    delete (doc as Record<string, unknown>).minimap;

    const circuit = validateStage(doc, "defaults.json");

    expect(circuit.id).toBe("test-stage");
    expect(circuit.difficulty).toBe(3);
    expect(circuit.road.sampleStep).toBe(2);
    expect(circuit.minimap.path).toBe("auto");
    expect(circuit.source).toBe("defaults.json");
    // Surfaces are returned ordered by `from`.
    expect(circuit.surfaces.map((s) => s.id)).toEqual(["sz-a", "sz-b", "sz-c"]);
  });

  it("names a missing required field (AC7)", () => {
    const doc = clone(makeStageDocument());
    delete (doc as Record<string, unknown>).name;
    const error = expectError(doc);
    expect(error.has("name")).toBe(true);
    expect(error.issues.find((i) => i.path === "name")?.code).toBe("required");
  });

  it("names a wrong-typed field with its exact path (AC7)", () => {
    const doc = clone(makeStageDocument());
    (doc.checkpoints as Array<Record<string, unknown>>)[1]!.width = "wide";
    const error = expectError(doc);
    expect(error.path).toBe("checkpoints[1].width");
    expect(error.issues.find((i) => i.path === "checkpoints[1].width")?.code).toBe("type");
    expect(error.message).toContain("checkpoints[1].width");
  });

  it("names an out-of-range value (AC7)", () => {
    const doc = clone(makeStageDocument());
    (doc.checkpoints as Array<Record<string, unknown>>)[0]!.t = 1.5;
    const error = expectError(doc);
    expect(error.has("checkpoints[0].t")).toBe(true);
    expect(error.issues.find((i) => i.path === "checkpoints[0].t")?.code).toBe("range");
  });

  it("rejects an unknown enum member (AC7)", () => {
    const doc = clone(makeStageDocument());
    doc.biome = "lunar";
    expect(expectError(doc).has("biome")).toBe(true);
  });

  it("rejects a duplicate checkpoint id (AC7)", () => {
    const doc = clone(makeStageDocument());
    (doc.checkpoints as Array<Record<string, unknown>>)[1]!.id = "cp-1";
    const error = expectError(doc);
    expect(error.issues.find((i) => i.path === "checkpoints[1].id")?.code).toBe("unique");
  });

  it("rejects mis-ordered checkpoints (AC7)", () => {
    const doc = clone(makeStageDocument());
    (doc.checkpoints as Array<Record<string, unknown>>)[1]!.t = 0.1;
    expect(expectError(doc).issues.find((i) => i.path === "checkpoints[1].t")?.code).toBe("ordering");
  });

  it("rejects a surface gap with a coverage error naming the zone (AC7)", () => {
    const doc = clone(makeStageDocument());
    (doc.surfaces as Array<Record<string, unknown>>)[1]!.from = 0.35;
    const error = expectError(doc);
    const coverage = error.issues.find((i) => i.code === "coverage");
    expect(coverage).toBeDefined();
    expect(coverage!.message).toContain("sz-b");
  });

  it("rejects an unsupported schema version (AC7)", () => {
    const doc = clone(makeStageDocument());
    doc.schemaVersion = 2;
    expect(expectError(doc).issues.find((i) => i.path === "schemaVersion")?.code).toBe("version");
  });

  it("reports every problem in one error, not just the first (AC7)", () => {
    const doc = clone(makeStageDocument());
    doc.name = "";
    doc.biome = "lunar";
    (doc.checkpoints as Array<Record<string, unknown>>)[0]!.width = -1;
    const error = expectError(doc);
    const paths = error.issues.map((i) => i.path);
    expect(paths).toContain("name");
    expect(paths).toContain("biome");
    expect(paths).toContain("checkpoints[0].width");
  });

  it("turns malformed JSON into a parse error naming the source (AC7)", () => {
    try {
      parseStage("{ not json", "broken.json");
      throw new Error("expected parseStage to throw");
    } catch (error) {
      expect(error).toBeInstanceOf(StageValidationError);
      expect((error as StageValidationError).path).toBe("$");
      expect((error as StageValidationError).issues[0]!.code).toBe("parse");
      expect((error as Error).message).toContain("broken.json");
    }
  });
});

describe("#APEX-29 foliage and weather defaults", () => {
  it("defaults the foliage seed from the terrain seed and density to 1", () => {
    const doc = clone(makeStageDocument());
    const terrain = (doc as Record<string, unknown>).terrain as Record<string, unknown> | undefined;
    (doc as Record<string, unknown>).terrain = { ...(terrain ?? {}), seed: 4242 };

    const circuit = validateStage(doc, "foliage-default.json");

    expect(circuit.foliage).toEqual({ seed: 4242, density: 1 });
    expect(circuit.weather).toBe("clear");
  });

  it("keeps an authored foliage seed/density and weather preset", () => {
    const doc = clone(makeStageDocument());
    (doc as Record<string, unknown>).foliage = { seed: 7, density: 0.5 };
    (doc as Record<string, unknown>).weather = "rain";

    const circuit = validateStage(doc, "foliage-authored.json");

    expect(circuit.foliage).toEqual({ seed: 7, density: 0.5 });
    expect(circuit.weather).toBe("rain");
  });

  it("rejects an unknown weather preset, naming the field", () => {
    const doc = clone(makeStageDocument());
    (doc as Record<string, unknown>).weather = "snow";
    const error = expectError(doc);
    expect(error.has("weather")).toBe(true);
  });

  it("rejects an out-of-range foliage density, naming the field", () => {
    const doc = clone(makeStageDocument());
    (doc as Record<string, unknown>).foliage = { density: 3 };
    const error = expectError(doc);
    expect(error.has("foliage.density")).toBe(true);
  });
});

describe("closed-loop validation (#APEX-52)", () => {
  /** A valid closed loop: start on the first control point, finish at the seam. */
  function closedDoc(): Record<string, unknown> {
    const doc = clone(makeStageDocument());
    doc.spline = {
      closed: true,
      tension: 0.5,
      points: [
        { x: 0, y: 0, z: 0 },
        { x: 0, y: 0, z: 60 },
        { x: 40, y: 0, z: 90 },
      ],
    };
    (doc.start as Record<string, unknown>).position = [0, 0, 0];
    (doc.finish as Record<string, unknown>).t = 1;
    return doc;
  }

  it("accepts a closed loop whose start and finish meet at the seam", () => {
    expect(() => validateStage(closedDoc(), "loop.json")).not.toThrow();
  });

  it("rejects a start that is not on the loop, naming start.position", () => {
    const doc = closedDoc();
    (doc.start as Record<string, unknown>).position = [50, 0, 50];
    const error = expectError(doc);
    expect(error.has("start.position")).toBe(true);
  });

  it("rejects a finish away from the seam, naming finish.t", () => {
    const doc = closedDoc();
    (doc.finish as Record<string, unknown>).t = 0.5;
    const error = expectError(doc);
    expect(error.has("finish.t")).toBe(true);
  });

  it("rejects a closed loop with fewer than three control points", () => {
    const doc = closedDoc();
    (doc.spline as Record<string, unknown>).points = [
      { x: 0, y: 0, z: 0 },
      { x: 0, y: 0, z: 60 },
    ];
    const error = expectError(doc);
    expect(error.has("spline.points")).toBe(true);
  });
});

