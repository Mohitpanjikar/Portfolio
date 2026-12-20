/* All connections are one mesh with one draw call. Each vertex knows which link it belongs to,
   so a link can be dimmed or lit by changing a single number. */
import * as THREE from "three";
import { links, type LinkKind } from "@/lib/explorer/system";
import type { Point } from "@/lib/explorer/layout";

const ORDER: LinkKind[] = ["sync", "async", "event", "db"];
export const kindIndex = (k: LinkKind) => ORDER.indexOf(k);
export const kindOrder = ORDER;

export function wireGeometry(routes: Point[][]) {
  const pos: number[] = [], info: number[] = [], side: number[] = [], index: number[] = [];
  routes.forEach((p, l) => {
    const kind = kindIndex(links[l].kind), last = p.length - 1;
    let dist = 0;
    const base = pos.length / 3;
    p.forEach((q, i) => {
      const a = p[Math.max(0, i - 1)], b = p[Math.min(last, i + 1)], len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      const nx = -(b[1] - a[1]) / len, nz = (b[0] - a[0]) / len;
      if (i) dist += Math.hypot(q[0] - p[i - 1][0], q[1] - p[i - 1][1]);
      for (const s of [-1, 1]) { pos.push(q[0] + nx * s * 0.13, 0, q[1] + nz * s * 0.13); info.push(l, kind, dist); side.push(s); }
      if (i) { const k = base + i * 2; index.push(k - 2, k - 1, k, k, k - 1, k + 1); }
    });
    // Arrowhead
    const e = p[last], f = p[last - 1], d = Math.hypot(e[0] - f[0], e[1] - f[1]) || 1, dx = (e[0] - f[0]) / d, dz = (e[1] - f[1]) / d, k = pos.length / 3;
    for (const [along, across] of [[0.12, 0], [-0.5, 0.36], [-0.5, -0.36]]) { pos.push(e[0] + dx * along - dz * across, 0.015, e[1] + dz * along + dx * across); info.push(l, kind, -1); side.push(0); }
    index.push(k, k + 1, k + 2);
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("aInfo", new THREE.Float32BufferAttribute(info, 3));
  g.setAttribute("aSide", new THREE.Float32BufferAttribute(side, 1));
  g.setIndex(index);
  return g;
}

export const wireMaterial = () => new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, side: THREE.DoubleSide,
  uniforms: { uOn: { value: new Float32Array(links.length).fill(0.5) }, uColor: { value: ORDER.map(() => new THREE.Color()) }, uTime: { value: 0 } },
  vertexShader: /* glsl */ `
    attribute vec3 aInfo; attribute float aSide;
    uniform float uOn[${links.length}]; uniform vec3 uColor[4];
    varying float vOn; varying vec3 vColor; varying float vKind; varying float vDist; varying float vSide;
    void main() {
      vOn = uOn[int(aInfo.x + .5)]; vKind = aInfo.y; vDist = aInfo.z; vSide = aSide; vColor = uColor[int(aInfo.y + .5)];
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position.x, position.y + step(.8, vOn) * .02, position.z, 1.);
    }`,
  fragmentShader: /* glsl */ `
    uniform float uTime;
    varying float vOn; varying vec3 vColor; varying float vKind; varying float vDist; varying float vSide;
    void main() {
      float a = 1.;
      if (vDist >= 0.) {
        float s = abs(vSide), w = fwidth(vSide), run = vDist - uTime * 1.6, dw = fwidth(vDist);
        a = 1. - smoothstep(.62 - w, .62 + w, s);                                              // API call: a solid line
        if (vKind > 2.5) a = smoothstep(.3 - w, .3 + w, s) * (1. - smoothstep(1. - w, 1., s)); // database: a double line
        else if (vKind > 1.5) a *= 1. - smoothstep(.22, .22 + dw, abs(fract(run / .55) - .5) * .55 * 1.6);  // events: dots
        else if (vKind > .5) a *= 1. - smoothstep(.34, .34 + dw, abs(fract(run / 1.1) - .5) * 1.1);         // queue: dashes
        float pulse = smoothstep(.75, 1., 1. - abs(fract(run / 5.) - .5) * 2.);                // a soft pulse shows the direction
        a *= .72 + .28 * pulse * step(.4, vOn) + .2 * step(.8, vOn);
      }
      gl_FragColor = vec4(vColor, min(1., a) * vOn);
    }`,
});
