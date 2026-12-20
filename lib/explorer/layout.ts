/* Works out where everything goes. Layers run left to right, and each line finds its own way
   around the blocks with A* search, so a new component never needs coordinates. */
import { layers, links, nodes } from "./system";

export const HALF = 1.1;            // half a block's footprint
const COL = 5.5, ROW = 4, STEP = 0.5, MARGIN = 3;
export type Point = [x: number, z: number];

export const places: Record<string, Point> = {};
export const lanes = layers.map((layer, c) => {
  const inside = nodes.filter((n) => n.layer === layer.id), x = (c - (layers.length - 1) / 2) * COL;
  inside.forEach((n, i) => { places[n.id] = [x, (i - (inside.length - 1) / 2) * ROW]; });
  return { ...layer, x, depth: inside.length * ROW };
});
const deepest = Math.max(...lanes.map((l) => l.depth));
export const size = { x: layers.length * COL, z: deepest };

function routeAll(): Point[][] {
  const W = Math.round((size.x + MARGIN * 2) / STEP) + 1, H = Math.round((size.z + MARGIN * 2) / STEP) + 1;
  const x0 = -(W - 1) / 2 * STEP, z0 = -(H - 1) / 2 * STEP;
  const cell = ([x, z]: Point) => Math.round((z - z0) / STEP) * W + Math.round((x - x0) / STEP);
  const at = (c: number): Point => [x0 + (c % W) * STEP, z0 + Math.floor(c / W) * STEP];
  const owner = new Int16Array(W * H).fill(-1), used = [new Uint8Array(W * H), new Uint8Array(W * H)];
  nodes.forEach((n, i) => {
    for (let c = 0; c < W * H; c++) {
      const [x, z] = at(c);
      if (Math.abs(x - places[n.id][0]) <= HALF + 0.3 && Math.abs(z - places[n.id][1]) <= HALF + 0.3) owner[c] = i;
    }
  });
  const index = Object.fromEntries(nodes.map((n, i) => [n.id, i]));
  const moves = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  const span = (i: number) => Math.hypot(places[links[i].from][0] - places[links[i].to][0], places[links[i].from][1] - places[links[i].to][1]);
  const result: Point[][] = [];

  // Short links first: they get the direct way.
  for (const l of links.map((_, i) => i).sort((a, b) => span(a) - span(b))) {
    const a = cell(places[links[l].from]), b = cell(places[links[l].to]), ia = index[links[l].from], ib = index[links[l].to];
    const bx = b % W, bz = Math.floor(b / W);
    const cost = new Float32Array(W * H * 4).fill(Infinity), came = new Int32Array(W * H * 4).fill(-1);
    const buckets: number[][] = [];
    const push = (s: number, f: number) => { (buckets[Math.round(f * 4)] ??= []).push(s); };
    const guess = (c: number) => Math.abs((c % W) - bx) + Math.abs(Math.floor(c / W) - bz);
    for (let d = 0; d < 4; d++) { cost[a * 4 + d] = 0; push(a * 4 + d, guess(a)); }
    let end = -1;
    for (let f = 0; f < buckets.length && end < 0; f++) {
      const bucket = buckets[f];
      while (bucket?.length) {
        const s = bucket.pop()!, c = s >> 2, d = s & 3;
        if (c === b) { end = s; break; }
        if (Math.round((cost[s] + guess(c)) * 4) < f) continue;
        const cx = c % W, cz = Math.floor(c / W);
        for (let n = 0; n < 4; n++) {
          const x = cx + moves[n][0], z = cz + moves[n][1];
          if (x < 0 || z < 0 || x >= W || z >= H) continue;
          const next = z * W + x, own = owner[next];
          if (own >= 0) {
            if (own !== ia && own !== ib) continue;
            // Near its own block a line may only go straight in or out, never along the side.
            const [px, pz] = at(next), [ox, oz] = places[nodes[own].id];
            if (Math.abs(px - ox) > 0.55 && Math.abs(pz - oz) > 0.55) continue;
          }
          const price = cost[s] + 1 + (n === d ? 0 : 4) + (own < 0 ? used[n >> 1][next] * 2.5 : 0), t = next * 4 + n;
          if (price < cost[t]) { cost[t] = price; came[t] = s; push(t, price + guess(next)); }
        }
      }
    }
    const path: Point[] = [];
    for (let s = end; s >= 0; s = came[s]) { path.push(at(s >> 2)); used[(s & 3) >> 1][s >> 2] = Math.min(8, used[(s & 3) >> 1][s >> 2] + 1); }
    result[l] = smooth(trim(path.reverse(), links[l].from, links[l].to));
  }
  return result;
}

/** Cuts off the parts under the blocks and drops points along straight runs. */
function trim(path: Point[], from: string, to: string) {
  const inside = (p: Point, id: string) => Math.abs(p[0] - places[id][0]) < HALF + 0.2 && Math.abs(p[1] - places[id][1]) < HALF + 0.2;
  const start = path.findIndex((p) => !inside(p, from));
  let stop = path.length - 1;
  while (stop > start && inside(path[stop], to)) stop--;
  const p = path.slice(Math.max(0, start), stop + 1);
  const reach = (end: number, next: number) => {
    const [q, r] = [p[end], p[next]], d = Math.hypot(q[0] - r[0], q[1] - r[1]) || 1;
    p[end] = [q[0] + ((q[0] - r[0]) / d) * 0.2, q[1] + ((q[1] - r[1]) / d) * 0.2];
  };
  if (p.length > 1) { reach(0, 1); reach(p.length - 1, p.length - 2); }
  return p.filter((q, i) => i === 0 || i === p.length - 1 || (p[i - 1][0] === q[0]) !== (p[i + 1][0] === q[0]));
}
/** Rounds each corner. */
function smooth(p: Point[], r = 0.4) {
  const out: Point[] = [p[0]];
  for (let i = 1; i < p.length - 1; i++) {
    const [a, b, c] = [p[i - 1], p[i], p[i + 1]], la = Math.hypot(a[0] - b[0], a[1] - b[1]), lc = Math.hypot(c[0] - b[0], c[1] - b[1]), k = Math.min(r, la / 2, lc / 2);
    const s: Point = [b[0] + ((a[0] - b[0]) / la) * k, b[1] + ((a[1] - b[1]) / la) * k], e: Point = [b[0] + ((c[0] - b[0]) / lc) * k, b[1] + ((c[1] - b[1]) / lc) * k];
    for (let t = 0; t <= 4; t++) { const u = t / 4, v = 1 - u; out.push([v * v * s[0] + 2 * v * u * b[0] + u * u * e[0], v * v * s[1] + 2 * v * u * b[1] + u * u * e[1]]); }
  }
  out.push(p[p.length - 1]);
  return out;
}

let cache: Point[][] | null = null;
/** One path per link, in the same order as `links`. Worked out once, the first time it's needed. */
export const routes = () => (cache ??= routeAll());
