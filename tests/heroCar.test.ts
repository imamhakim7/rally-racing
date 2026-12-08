import { describe, expect, it } from "vitest";
import * as THREE from "three";
import { CAR_COLORS, skinCarWithHero } from "../src/scenes/heroCar";

/**
 * #APEX-65 — the hero-car skinning must tint every car independently and never
 * mutate the shared template.
 */
describe("skinCarWithHero (#APEX-65)", () => {
  function templateWithPaint(): THREE.Group {
    const paint = new THREE.MeshStandardMaterial({ name: "paint", color: 0xffffff });
    const glass = new THREE.MeshStandardMaterial({ name: "glass", color: 0x10141c });
    const template = new THREE.Group();
    template.add(new THREE.Mesh(new THREE.BoxGeometry(), paint));
    template.add(new THREE.Mesh(new THREE.BoxGeometry(), glass));
    return template;
  }

  function paintOf(group: THREE.Object3D): THREE.MeshStandardMaterial | undefined {
    let found: THREE.MeshStandardMaterial | undefined;
    group.traverse((object) => {
      const m = (object as THREE.Mesh).material as THREE.MeshStandardMaterial | undefined;
      if (m && m.name === "paint") found = m;
    });
    return found;
  }

  it("tints each car independently, not a shared material", () => {
    const template = templateWithPaint();
    const a = new THREE.Group();
    const b = new THREE.Group();
    skinCarWithHero(a, template, CAR_COLORS[0]!);
    skinCarWithHero(b, template, CAR_COLORS[1]!);

    const paintA = paintOf(a)!;
    const paintB = paintOf(b)!;
    expect(paintA.color.getHex()).toBe(CAR_COLORS[0]!);
    expect(paintB.color.getHex()).toBe(CAR_COLORS[1]!);
    expect(paintA).not.toBe(paintB);
  });

  it("leaves the template's paint material (and colour) untouched", () => {
    const template = templateWithPaint();
    const before = paintOf(template)!;
    const car = new THREE.Group();
    skinCarWithHero(car, template, CAR_COLORS[2]!);

    expect(paintOf(template)).toBe(before);
    expect(before.color.getHex()).toBe(0xffffff);
  });

  function materialNamed(group: THREE.Object3D, name: string): THREE.MeshStandardMaterial | undefined {
    let found: THREE.MeshStandardMaterial | undefined;
    group.traverse((o) => {
      const m = (o as THREE.Mesh).material as THREE.MeshStandardMaterial | undefined;
      if (m?.name === name) found = m;
    });
    return found;
  }

  it("does not tint non-paint materials", () => {
    const template = templateWithPaint();
    const car = new THREE.Group();
    skinCarWithHero(car, template, 0x000000);
    expect(materialNamed(car, "glass")!.color.getHex()).toBe(0x10141c);
  });

  it("replaces the placeholder children and is idempotent on re-apply", () => {
    const template = templateWithPaint();
    const car = new THREE.Group();
    const placeholder = new THREE.Mesh(
      new THREE.BoxGeometry(),
      new THREE.MeshStandardMaterial({ name: "box" }),
    );
    car.add(placeholder);

    expect(skinCarWithHero(car, template, CAR_COLORS[3]!)).toBe(true);
    const skinned = car.children[0]!;
    expect(skinCarWithHero(car, template, CAR_COLORS[4]!)).toBe(true);
    // Re-applying must be a no-op: same clone, no disposal of the hero geometry.
    expect(car.children[0]).toBe(skinned);
    expect(car.children.length).toBe(1);
    expect(paintOf(car)!.color.getHex()).toBe(CAR_COLORS[3]!);
  });

  it("returns false and leaves the placeholder when the template has no meshes", () => {
    const car = new THREE.Group();
    car.add(new THREE.Mesh(new THREE.BoxGeometry(), new THREE.MeshStandardMaterial()));
    expect(skinCarWithHero(car, new THREE.Group(), CAR_COLORS[0]!)).toBe(false);
    expect(car.children.length).toBe(1);
  });
});
