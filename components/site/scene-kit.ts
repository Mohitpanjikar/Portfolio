/* The graph-paper ground for the 3D scene, and theme colours for its shaders. */
import * as THREE from "three";

/** One graph-paper square, in world units. */
const CELL = 0.5;

export const cssColor = (name: string) =>
  new THREE.Color(getComputedStyle(document.documentElement).getPropertyValue(name).trim() || "#000").convertLinearToSRGB();

export const groundVertex = /* glsl */ `varying vec2 vP; void main() { vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`;
export const groundFragment = /* glsl */ `
  uniform vec3 uGrid; uniform vec2 uSize; varying vec2 vP;
  void main() {
    vec2 c = vP / ${CELL.toFixed(2)}, w = fwidth(c);
    vec2 d = abs(fract(c - .5) - .5) / w;
    float line = 1. - min(min(d.x, d.y), 1.);
    line *= 1. - smoothstep(.35, .9, max(w.x, w.y));
    float r = length(vP / uSize);
    gl_FragColor = vec4(uGrid, line * (1. - smoothstep(.55, 1., r)));
  }`;
