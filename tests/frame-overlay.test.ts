import { describe, expect, it } from "vitest";
import {
  formatFrameBudget,
  frameBudgetAttributes,
  mountFrameOverlay,
  updateFrameBudgetElement,
} from "../src/ui/frameOverlay";
import { FRAME_BUDGET_MS, summarizeFrames } from "../src/engine/frame-budget";

function stats(samples: number[], budgetMs = FRAME_BUDGET_MS) {
  return summarizeFrames(samples, budgetMs);
}

interface StubElement extends HTMLElement {
  attrs: Map<string, string>;
}

function stubElement(): StubElement {
  const attrs = new Map<string, string>();
  return {
    textContent: "",
    attrs,
    setAttribute(name: string, value: string) {
      attrs.set(name, value);
    },
  } as unknown as StubElement;
}

describe("formatFrameBudget", () => {
  it("reports the budget, fps, percentiles, over-budget count and preset", () => {
    const text = formatFrameBudget(stats([10, 10, 10, 10]), "high");
    expect(text).toContain(`frame budget ${FRAME_BUDGET_MS.toFixed(1)} ms`);
    expect(text).toContain("100 fps");
    expect(text).toContain("p50 10.0 ms");
    expect(text).toContain("p95 10.0 ms");
    expect(text).toContain("0/4 over");
    expect(text).toContain("0/4 spikes (0.0%)");
    expect(text).toContain("within · high");
  });

  it("reports draw calls, triangles and memory, the counters the epic names (#APEX-13/#APEX-43)", () => {
    const text = formatFrameBudget(stats([10, 10, 10, 10]), "high", {
      drawCalls: 42,
      triangles: 2048,
      geometries: 7,
      textures: 3,
    });
    expect(text).toContain("calls 42");
    expect(text).toContain("tris 2048");
    expect(text).toContain("geo 7");
    expect(text).toContain("tex 3");
  });

  it("reports the spike tail, which a passing p95 can hide (#APEX-44)", () => {
    const text = formatFrameBudget(stats([...Array(97).fill(10), 50, 50, 50]), "high");
    expect(text).toContain("3/100 spikes (3.0%)");
    expect(text).toContain("within · high");
  });

  it("marks an over-budget window and the active preset", () => {
    const text = formatFrameBudget(stats([30, 30, 30, 30]), "medium");
    expect(text).toContain("33 fps"); // p50 30 ms ≈ 33 fps
    expect(text).toContain("4/4 over");
    expect(text).toContain("OVER · medium");
  });
});

describe("frameBudgetAttributes", () => {
  it("projects machine-readable evidence", () => {
    const attrs = frameBudgetAttributes(stats([8, 8, 8, 40]), "low");
    expect(attrs["data-frame-budget"]).toBe("over");
    expect(attrs["data-preset"]).toBe("low");
    expect(attrs["data-samples"]).toBe("4");
    expect(attrs["data-over-budget"]).toBe("1");
    expect(Number(attrs["data-budget-ms"])).toBeCloseTo(FRAME_BUDGET_MS, 1);
    expect(Number(attrs["data-p95-ms"])).toBeGreaterThan(FRAME_BUDGET_MS);
    // 40 ms is over twice the 16.667 ms budget, so this window has one spike.
    expect(attrs["data-spikes"]).toBe("1");
    expect(attrs["data-spike-ratio"]).toBe("0.2500");
    expect(attrs["data-spike-budget"]).toBe("over");
  });

  it("projects the renderer counters (#APEX-43/#APEX-13)", () => {
    const attrs = frameBudgetAttributes(stats([8, 8, 8, 8]), "high", {
      drawCalls: 120,
      triangles: 36000,
      geometries: 34,
      textures: 12,
    });
    expect(attrs["data-draw-calls"]).toBe("120");
    expect(attrs["data-triangles"]).toBe("36000");
    expect(attrs["data-memory-geometries"]).toBe("34");
    expect(attrs["data-memory-textures"]).toBe("12");
  });

  it("flags a spike tail above 1% (#APEX-44)", () => {
    const attrs = frameBudgetAttributes(stats([...Array(98).fill(10), 50, 50]), "high");
    expect(attrs["data-spikes"]).toBe("2");
    expect(attrs["data-spike-ratio"]).toBe("0.0200");
    expect(attrs["data-spike-budget"]).toBe("over");
  });

  it("reports ok when p95 is inside the budget", () => {
    const attrs = frameBudgetAttributes(stats([8, 8, 8, 9]), "high");
    expect(attrs["data-frame-budget"]).toBe("ok");
  });
});

describe("updateFrameBudgetElement", () => {
  it("writes the display text and the data attributes", () => {
    const element = stubElement();
    updateFrameBudgetElement(element, stats([10, 10, 10, 10]), "high", {
      drawCalls: 9,
      triangles: 512,
      geometries: 2,
      textures: 1,
    });
    expect(element.textContent).toContain("within · high");
    expect(element.textContent).toContain("calls 9");
    expect(element.textContent).toContain("tris 512");
    expect(element.attrs.get("data-preset")).toBe("high");
    expect(element.attrs.get("data-p95-ms")).toBe("10.00");
    expect(element.attrs.get("data-draw-calls")).toBe("9");
    expect(element.attrs.get("data-triangles")).toBe("512");
  });

  it("does not rewrite identical text (no per-frame DOM churn)", () => {
    const element = stubElement();
    const window = stats([10, 10, 10, 12]);
    updateFrameBudgetElement(element, window, "high");
    const first = element.textContent;
    updateFrameBudgetElement(element, window, "high");
    expect(element.textContent).toBe(first);

    updateFrameBudgetElement(element, stats([30, 30, 30, 30]), "medium");
    expect(element.textContent).not.toBe(first);
  });
});

describe("mountFrameOverlay", () => {
  interface FakeNode {
    tagName: string;
    className: string;
    textContent: string;
    hidden: boolean;
    children: FakeNode[];
    attrs: Map<string, string>;
    setAttribute(name: string, value: string): void;
    append(...nodes: FakeNode[]): void;
    remove(): void;
  }

  function fakeNode(tagName: string): FakeNode {
    return {
      tagName,
      className: "",
      textContent: "",
      hidden: false,
      children: [],
      attrs: new Map(),
      setAttribute(name, value) {
        this.attrs.set(name, value);
      },
      append(...nodes) {
        this.children.push(...nodes);
      },
      remove() {
        this.children = [];
      },
    };
  }

  function fakeDocument(): Document {
    const document = {
      createElement: (tag: string) => fakeNode(tag),
    };
    return document as unknown as Document;
  }

  it("keeps the stylesheet when a window is painted (text is a child, not the root)", () => {
    const host = fakeNode("body") as unknown as HTMLElement;
    const handle = mountFrameOverlay(host, fakeDocument());
    const root = handle.element as unknown as FakeNode;

    expect(root.hidden).toBe(true);
    expect(root.children[0]?.tagName).toBe("style");

    handle.update(stats([10, 10, 10, 10]), "high", {
      drawCalls: 5,
      triangles: 300,
      geometries: 3,
      textures: 2,
    });
    expect(root.children[0]?.tagName).toBe("style");
    const text = root.children[1];
    expect(text?.textContent).toContain("within · high");
    expect(text?.textContent).toContain("calls 5");
    expect(text?.textContent).toContain("tris 300");
    expect(root.attrs.get("data-preset")).toBe("high");
    expect(root.attrs.get("data-draw-calls")).toBe("5");
    expect(root.attrs.get("data-triangles")).toBe("300");
  });

  it("toggles visibility without touching the text", () => {
    const host = fakeNode("body") as unknown as HTMLElement;
    const handle = mountFrameOverlay(host, fakeDocument());
    const root = handle.element as unknown as FakeNode;

    handle.setVisible(true);
    expect(root.hidden).toBe(false);
    expect(handle.visible).toBe(true);
    handle.setVisible(false);
    expect(root.hidden).toBe(true);
    expect(handle.visible).toBe(false);
  });
});
