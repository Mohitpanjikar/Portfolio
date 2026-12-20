/* The camera for the explorer: a flat (orthographic) view that circles a point on the board.
   u and v are screen directions measured in world units, so moving and zooming stay simple. */
import { size } from "@/lib/explorer/layout";

const RAD = Math.PI / 180, TURN = Math.PI * 2;
const HOME = { turn: 36 * RAD, tilt: 34 * RAD }, TILT = [29 * RAD, 72 * RAD] as const;
/** Smallest comfortable scale, in pixels per unit. Below this the labels would collide. */
const READABLE = 25;
const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));

export type View = {
  /** The point on the board at the centre of the screen, and where it's heading. */
  x: number; z: number; toX: number; toZ: number;
  turn: number; toTurn: number; tilt: number; toTilt: number;
  scale: number; zoom: number; inset: number;
  home: boolean; kick: () => void;
};
export const newView = (): View => ({ x: 0, z: 0, toX: 0, toZ: 0, turn: HOME.turn, toTurn: HOME.turn, tilt: HOME.tilt, toTilt: HOME.tilt, scale: 0, zoom: 1, inset: 0, home: true, kick: () => {} });

const trig = ({ turn, tilt }: { turn: number; tilt: number }) => ({ ca: Math.cos(turn), sa: Math.sin(turn), ce: Math.cos(tilt), se: Math.sin(tilt) });
/** Where a point lands on screen, in world units. */
export function project(view: View, x: number, y: number, z: number): [number, number] {
  const { ca, sa, ce, se } = trig(view);
  return [x * ca - z * sa, y * ce - (x * sa + z * ca) * se];
}
/** Camera directions: right on screen, and from the board towards the viewer. */
export function axes(view: View) {
  const { ca, sa, ce, se } = trig(view);
  return { right: [ca, 0, -sa] as const, toward: [sa * ce, se, ca * ce] as const, front: [sa, ca] as const };
}
/** Screen position back to a point on the board. */
function ground(view: View, u: number, v: number): [number, number] {
  const { ca, sa, se } = trig(view), w = -v / se;
  return [u * ca + w * sa, w * ca - u * sa];
}
/** Half the board's size on screen, with room for labels. */
function extent(view: { turn: number; tilt: number }) {
  const { ca, sa, se } = trig(view), [c, s] = [Math.abs(ca), Math.abs(sa)];
  return [(size.x * c + size.z * s) / 2 + 0.6, ((size.x * s + size.z * c) * se) / 2 + 1.6];
}
// Measured from the starting angle, so turning the board never changes its size.
const [HALF_U, HALF_V] = extent(HOME);
const fitScale = (w: number, h: number) => Math.min(w / (HALF_U * 2), h / (HALF_V * 2));

export function pan(view: View, du: number, dv: number) {
  const [x, z] = ground(view, du, dv);
  view.toX += x; view.toZ += z;
}
/** A finger only drags sideways (up and down scrolls the page), so follow the board's long side instead of sliding off it. */
export function follow(view: View, du: number) {
  const { ca, sa, se } = trig(view);
  pan(view, du, du * clamp((-sa * se) / (Math.abs(ca) < 0.05 ? 0.05 : ca), -0.6, 0.6));
}
export function rotate(view: View, turn: number, tilt = 0) {
  view.toTurn += turn;
  view.toTilt = clamp(view.toTilt + tilt, TILT[0], TILT[1]);
}
/** Back to the starting angle, the short way round. */
export function straighten(view: View) {
  view.toTurn = HOME.turn + Math.round((view.toTurn - HOME.turn) / TURN) * TURN;
  view.toTilt = HOME.tilt;
}

/** Moves the view towards its target. `ease` is 1 to jump straight there. */
export function settle(view: View, w: number, h: number, inset: number, ease: number) {
  view.turn += (view.toTurn - view.turn) * ease;
  view.tilt += (view.toTilt - view.tilt) * ease;
  const free = w - inset, base = Math.max(fitScale(free, h), READABLE);
  view.zoom = clamp(view.zoom, Math.min(1, fitScale(w, h) / base), 60 / base);
  const scale = base * view.zoom, [halfU, halfV] = extent(view), rangeU = Math.max(0, halfU - free / 2 / scale), rangeV = Math.max(0, halfV - h / 2 / scale);
  // On a small screen, start near the front door instead of on empty floor.
  if (view.home) { view.toX = rangeU > 3 ? -size.x * 0.38 : 0; view.toZ = 0; view.home = false; }
  const [u, v] = project(view, view.toX, 0, view.toZ);
  [view.toX, view.toZ] = ground(view, clamp(u, -rangeU, rangeU), clamp(v, -rangeV, rangeV));
  if (!view.scale) Object.assign(view, { scale, x: view.toX, z: view.toZ, inset });
  view.scale += (scale - view.scale) * ease;
  view.x += (view.toX - view.x) * ease;
  view.z += (view.toZ - view.z) * ease;
  view.inset += (inset - view.inset) * ease;
}
