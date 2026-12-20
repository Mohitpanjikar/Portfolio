/* What each kind of component looks like. A shape is a list of rounded boxes and drums on a base plate. */
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import type { Shape } from "@/lib/explorer/system";

export type Tint = "body" | "light" | "deep";
export type Part = { kind: "box" | "drum"; size: [w: number, h: number, d: number]; at: [x: number, y: number, z: number]; tint: Tint };
const box = (w: number, h: number, d: number, x: number, y: number, z: number, tint: Tint = "body"): Part => ({ kind: "box", size: [w, h, d], at: [x, y, z], tint });
const drum = (r: number, h: number, y: number, tint: Tint = "body"): Part => ({ kind: "drum", size: [r, h, r], at: [0, y, 0], tint });

const BASE = 0.2;
const plate = box(2.2, BASE, 2.2, 0, 0, 0, "light");
export const shapes: Record<Shape, Part[]> = {
  phone: [plate, box(1.05, 1.8, 0.28, 0, BASE, 0, "deep"), box(0.85, 1.45, 0.06, 0, BASE + 0.2, 0.15, "light")],
  browser: [plate, box(1.8, 1.35, 0.22, 0, BASE, 0, "body"), box(1.6, 0.92, 0.06, 0, BASE + 0.12, 0.11, "light")],
  stack: [plate, ...[0, 1, 2].map((i) => box(1.6, 0.3, 1.6, 0, BASE + i * 0.42, 0, i === 1 ? "deep" : "body"))],
  cube: [plate, box(1.55, 1.05, 1.55, 0, BASE, 0), box(0.8, 0.14, 0.8, 0, BASE + 1.05, 0, "light")],
  shield: [plate, box(1.6, 1.25, 0.42, 0, BASE, -0.1), box(1.1, 0.8, 0.12, 0, BASE + 0.22, 0.12, "light")],
  queue: [plate, ...[-0.66, -0.22, 0.22, 0.66].map((x, i) => box(0.32, 0.95, 1.5, x, BASE, 0, i % 2 ? "deep" : "body"))],
  db: [plate, ...[0, 1, 2].map((i) => drum(0.8, 0.34, BASE + i * 0.42, i === 1 ? "deep" : "body"))],
  disc: [plate, drum(0.82, 0.3, BASE), drum(0.5, 0.22, BASE + 0.3, "light")],
  gear: [plate, box(1.5, 0.5, 1.5, 0, BASE, 0), box(0.95, 0.42, 0.95, 0, BASE + 0.5, 0, "deep")],
};

/** Height of the top of a shape, where its icon sits. */
export const topOf = (shape: Shape) => Math.max(...shapes[shape].map((p) => p.at[1] + p.size[1]));

const cache = new Map<string, THREE.BufferGeometry>();
/** Geometry is shared between blocks, so 32 blocks need only about a dozen shapes in memory. */
export function geometryOf({ kind, size: [w, h, d] }: Part) {
  const key = `${kind}${w}/${h}/${d}`;
  let g = cache.get(key);
  if (!g) {
    if (kind === "box") g = new RoundedBoxGeometry(w, h, d, 3, Math.min(0.12, h / 2.2, d / 2.2)).translate(0, h / 2, 0);
    else {
      const r = 0.08, p = [new THREE.Vector2(0, 0), new THREE.Vector2(w - r, 0), new THREE.Vector2(w, r), new THREE.Vector2(w, h - r), new THREE.Vector2(w - r * 0.3, h - r * 0.3), new THREE.Vector2(w - r, h), new THREE.Vector2(0, h)];
      g = new THREE.LatheGeometry(p, 40);
    }
    cache.set(key, g);
  }
  return g;
}
