"use client";
/* The frame loop moves the camera, materials and labels directly, as Three.js expects. */
/* eslint-disable react-hooks/immutability */
import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { HALF, lanes, places, routes, size as world, type Point } from "@/lib/explorer/layout";
import type { Mark, Route, Tone } from "@/lib/explorer/simulations";
import { kinds, layerById, linkBetween, links, nodeById, nodes } from "@/lib/explorer/system";
import { cssColor, groundFragment, groundVertex } from "../scene-kit";
import { geometryOf, shapes, topOf, type Tint } from "./shapes";
import { axes, project, settle, type View } from "./view";
import { kindOrder, wireGeometry, wireMaterial } from "./wires";

const TRAIL = 5, MAX_ROUTES = 3, LAG = 0.4;
const toneColor: Record<Tone, string> = { ok: "--layer-6", again: "--link-async", bad: "--mark" };

export type SceneProps = {
  view: React.RefObject<View>;
  labels: React.RefObject<HTMLDivElement | null>;
  /** Components and links to light up. Null means nothing is picked, so everything shows. */
  lit: Set<string> | null;
  hot: Set<number> | null;
  marks: Record<string, Mark>;
  run: { key: string; routes: Route[] } | null;
  hover: string | null;
  moving: boolean; calm: boolean; dark: boolean; active: boolean; inset: number;
  onPick: (id: string | null) => void;
  onHover: (id: string | null) => void;
};

const themeColor = (name: string) => new THREE.Color(getComputedStyle(document.documentElement).getPropertyValue(name).trim() || "#888");

/** Where each label belongs. Names sit in front of their block and layer names behind their row, from any angle. */
function labelSpot(el: HTMLElement, front: readonly [number, number]): [number, number, number] {
  const { tag, badge, lane } = el.dataset;
  if (lane) { const l = lanes[Number(lane)]; return [l.x, 0, (front[1] >= 0 ? -1 : 1) * (l.depth / 2 + 2.9)]; }
  const id = (tag ?? badge)!, [x, z] = places[id];
  return tag ? [x + front[0] * 1.2, 0, z + front[1] * 1.2] : [x, topOf(nodeById[id].shape) + 0.3, z];
}

/** The full path of a packet: along each line, and through the blocks between them. */
function trackOf(route: Route) {
  const paths = routes(), points: Point[] = [places[route.via[0]]];
  route.via.forEach((id, i) => {
    if (!i) return;
    const { index, reverse } = linkBetween(route.via[i - 1], id);
    points.push(...(reverse ? [...paths[index]].reverse() : paths[index]), places[id]);
  });
  const at = [0];
  for (let i = 1; i < points.length; i++) at.push(at[i - 1] + Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]));
  return { points, at, length: at[at.length - 1], seconds: Math.min(3.4, 0.9 + route.via.length * 0.42), tone: route.tone ?? "ok" };
}

function System({ view, labels, lit, hot, marks, run, hover, moving, calm, dark, inset, onPick, onHover }: SceneProps) {
  const { camera, size, invalidate } = useThree();

  const kit = useMemo(() => {
    const ground = new THREE.ShaderMaterial({
      vertexShader: groundVertex, fragmentShader: groundFragment, transparent: true, depthWrite: false,
      uniforms: { uGrid: { value: new THREE.Color() }, uSize: { value: new THREE.Vector2(world.x * 0.85, world.z * 1.05) } },
    });
    const c = document.createElement("canvas");
    c.width = c.height = 128;
    const g = c.getContext("2d")!, soft = g.createRadialGradient(64, 64, 18, 64, 64, 64);
    soft.addColorStop(0, "rgba(10,18,45,.5)"); soft.addColorStop(0.55, "rgba(10,18,45,.2)"); soft.addColorStop(1, "rgba(10,18,45,0)");
    g.fillStyle = soft; g.fillRect(0, 0, 128, 128);
    const shade = new THREE.CanvasTexture(c);
    const pads = lanes.map((l) => {
      const w = HALF * 2 + 1.3, d = l.depth - 0.3, r = 0.7, s = new THREE.Shape();
      s.moveTo(-w / 2 + r, -d / 2).lineTo(w / 2 - r, -d / 2).quadraticCurveTo(w / 2, -d / 2, w / 2, -d / 2 + r).lineTo(w / 2, d / 2 - r).quadraticCurveTo(w / 2, d / 2, w / 2 - r, d / 2)
        .lineTo(-w / 2 + r, d / 2).quadraticCurveTo(-w / 2, d / 2, -w / 2, d / 2 - r).lineTo(-w / 2, -d / 2 + r).quadraticCurveTo(-w / 2, -d / 2, -w / 2 + r, -d / 2);
      return { geo: new THREE.ShapeGeometry(s, 8), mat: new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.08, depthWrite: false }) };
    });
    const blocks = nodes.map((n) => ({
      ...n,
      paint: { body: new THREE.MeshStandardMaterial({ roughness: 0.5 }), light: new THREE.MeshStandardMaterial({ roughness: 0.6 }), deep: new THREE.MeshStandardMaterial({ roughness: 0.5 }) } as Record<Tint, THREE.MeshStandardMaterial>,
      full: { body: new THREE.Color(), light: new THREE.Color(), deep: new THREE.Color() } as Record<Tint, THREE.Color>,
      on: 1, lift: 0, down: 0,
    }));
    return { ground, shade, pads, blocks, wires: wireGeometry(routes()), wire: wireMaterial(), paper: new THREE.Color(), red: new THREE.Color(), tones: { ok: new THREE.Color(), again: new THREE.Color(), bad: new THREE.Color() } };
  }, []);
  useEffect(() => () => {
    kit.ground.dispose(); kit.shade.dispose(); kit.wires.dispose(); kit.wire.dispose();
    kit.pads.forEach((p) => { p.geo.dispose(); p.mat.dispose(); });
    kit.blocks.forEach((b) => Object.values(b.paint).forEach((m) => m.dispose()));
  }, [kit]);

  const groups = useRef<(THREE.Group | null)[]>([]);
  const sun = useRef<THREE.DirectionalLight>(null);
  const packets = useRef<THREE.InstancedMesh>(null);
  const tracks = useMemo(() => (run?.routes ?? []).map((r, i, all) => {
    // Packets on the same path set off one after another, so you can count them.
    const before = all.slice(0, i).filter((o) => o.via.join() === r.via.join()).length;
    return { ...trackOf(r), late: before * LAG };
  }), [run]);
  const clock = useRef({ intro: 0, t: 0, time: 0, seen: "" });
  useEffect(() => { clock.current.t = 0; }, [run?.key]);
  useEffect(() => { view.current.kick = invalidate; }, [view, invalidate]);
  useEffect(() => { invalidate(); }, [lit, hot, marks, run, hover, inset, moving, invalidate]);

  useEffect(() => {
    kit.paper.copy(themeColor("--background"));
    kit.red.copy(themeColor("--mark"));
    const ink = new THREE.Color(dark ? "#05060a" : "#101a3a"), white = new THREE.Color(dark ? "#c9cede" : "#ffffff");
    for (const b of kit.blocks) {
      const c = themeColor(layerById[b.layer].color);
      b.full.body.copy(c); b.full.light.copy(c).lerp(white, dark ? 0.35 : 0.72); b.full.deep.copy(c).lerp(ink, 0.28);
    }
    kit.pads.forEach((p, i) => { p.mat.color.copy(themeColor(lanes[i].color)); p.mat.opacity = dark ? 0.11 : 0.09; });
    kindOrder.forEach((k, i) => kit.wire.uniforms.uColor.value[i].copy(cssColor(kinds[k].color)));
    kit.ground.uniforms.uGrid.value.copy(cssColor("--grid"));
    (Object.keys(toneColor) as Tone[]).forEach((t) => kit.tones[t].copy(themeColor(toneColor[t])));
    invalidate();
  }, [dark, kit, invalidate]);

  const tmp = useMemo(() => ({ m: new THREE.Matrix4(), c: new THREE.Color(), up: new THREE.Vector3(0, 1, 0) }), []);

  useFrame((state, raw) => {
    const dt = Math.min(raw, 0.05), s = clock.current, soft = calm ? 1 : 1 - Math.exp(-dt * 9);
    s.intro = calm ? 1 : Math.min(1, s.intro + dt / 1.6);
    if (moving && !calm) { s.time += dt; s.t += dt; }

    // Camera
    const v = view.current;
    settle(v, size.width, size.height, inset, calm ? 1 : 1 - Math.exp(-dt * 5.5));
    const cam = camera as THREE.OrthographicCamera, { right, toward, front } = axes(v), aside = v.inset / 2 / v.scale;
    const cx = v.x + right[0] * aside, cz = v.z + right[2] * aside;
    cam.position.set(cx + toward[0] * 90, toward[1] * 90, cz + toward[2] * 90);
    // The light travels with the viewer, so the board looks as bright from behind.
    sun.current?.position.set(front[0] * 8 - right[0] * 8, 14, front[1] * 8 - right[2] * 8);
    cam.up.copy(tmp.up);
    cam.lookAt(cx, 0, cz);
    if (cam.zoom !== v.scale) { cam.zoom = v.scale; cam.updateProjectionMatrix(); }

    // Labels are HTML, so they stay sharp. They only move when the camera does.
    const key = `${cx.toFixed(3)}/${cz.toFixed(3)}/${v.turn.toFixed(4)}/${v.tilt.toFixed(4)}/${v.scale.toFixed(2)}/${size.width}/${size.height}`;
    if (labels.current && key !== s.seen) {
      s.seen = key;
      labels.current.style.visibility = "visible";
      const [u0, v0] = project(v, cx, 0, cz);
      for (const el of labels.current.children as HTMLCollectionOf<HTMLElement>) {
        const [pu, pv] = project(v, ...labelSpot(el, front));
        el.style.transform = `translate(${((pu - u0) * v.scale + size.width / 2).toFixed(1)}px, ${((v0 - pv) * v.scale + size.height / 2).toFixed(1)}px) translate(-50%, ${el.dataset.badge ? "-50%" : "0"})`;
      }
    }

    // Blocks
    kit.blocks.forEach((b, i) => {
      const on = !lit || lit.has(b.id) || hover === b.id ? 1 : 0, down = marks[b.id] === "down" ? 1 : 0;
      b.on += (on - b.on) * soft;
      b.down += (down - b.down) * soft;
      b.lift += ((hover === b.id ? 0.28 : lit?.has(b.id) ? 0.12 : 0) - b.lift) * soft;
      for (const t of ["body", "light", "deep"] as Tint[]) b.paint[t].color.copy(b.full[t]).lerp(kit.red, b.down * (t === "light" ? 0.35 : 0.85)).lerp(kit.paper, (1 - b.on) * 0.8);
      const g = groups.current[i];
      if (!g) return;
      const order = (places[b.id][0] + world.x / 2) / world.x, grow = calm ? 1 : THREE.MathUtils.smoothstep(s.intro * 1.7 - order * 0.8, 0, 0.7);
      g.scale.set(1, Math.max(0.01, grow), 1);
      g.position.y = b.lift;
      g.position.x = places[b.id][0] + (b.down > 0.05 && b.down < 0.97 && !calm ? Math.sin(state.clock.elapsedTime * 55) * 0.09 : 0);
    });

    // Lines
    const on = kit.wire.uniforms.uOn.value as Float32Array;
    for (let i = 0; i < links.length; i++) on[i] += ((hot ? (hot.has(i) ? 1 : 0.07) : 0.5) * s.intro - on[i]) * soft;
    kit.wire.uniforms.uTime.value = s.time;

    // Packets
    const mesh = packets.current;
    if (!mesh) return;
    for (let r = 0; r < MAX_ROUTES; r++) {
      const track = tracks[r];
      for (let j = 0; j <= TRAIL; j++) {
        const i = r * (TRAIL + 1) + j, t = track ? (s.t - track.late) / track.seconds : -1, eased = t < 1 ? t * t * (3 - 2 * t) : 1;
        const d = track ? eased * track.length - j * 0.5 : -1, leave = t > 1 ? Math.max(0, 1 - (t - 1) * 6) : 1;
        if (!track || calm || t < 0 || d < 0 || leave <= 0) { mesh.setMatrixAt(i, tmp.m.makeScale(0, 0, 0)); continue; }
        let k = 1;
        while (k < track.at.length - 1 && track.at[k] < d) k++;
        const f = (d - track.at[k - 1]) / Math.max(1e-6, track.at[k] - track.at[k - 1]), a = track.points[k - 1], b = track.points[k], w = (j ? 0.62 - j * 0.09 : 1) * leave;
        tmp.m.makeScale(w, w, w).setPosition(a[0] + (b[0] - a[0]) * f, 0.34, a[1] + (b[1] - a[1]) * f);
        mesh.setMatrixAt(i, tmp.m);
        mesh.setColorAt(i, kit.tones[track.tone]);
      }
    }
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  });

  return (
    <>
      <hemisphereLight args={["#ffffff", dark ? "#39405a" : "#c7d2ee", dark ? 1.9 : 2.3]} />
      <directionalLight ref={sun} position={[-6, 14, 9]} intensity={dark ? 1.5 : 1.7} />
      <mesh rotation-x={-Math.PI / 2} position-y={-0.08} material={kit.ground} renderOrder={-4}><planeGeometry args={[world.x * 1.8, world.z * 2.2]} /></mesh>
      {lanes.map((l, i) => <mesh key={l.id} geometry={kit.pads[i].geo} material={kit.pads[i].mat} rotation-x={-Math.PI / 2} position={[l.x, -0.05, 0]} renderOrder={-3} />)}
      {nodes.map((n) => (
        <mesh key={n.id} rotation-x={-Math.PI / 2} position={[places[n.id][0] + 0.12, -0.03, places[n.id][1] + 0.16]} renderOrder={-2}>
          <planeGeometry args={[3.7, 3.7]} /><meshBasicMaterial map={kit.shade} transparent opacity={dark ? 0.9 : 0.5} depthWrite={false} />
        </mesh>
      ))}
      <mesh geometry={kit.wires} material={kit.wire} renderOrder={-1} frustumCulled={false} />
      {kit.blocks.map((b, i) => (
        <group key={b.id} ref={(g) => { groups.current[i] = g; }} position={[places[b.id][0], 0, places[b.id][1]]}
          onClick={(e) => { e.stopPropagation(); onPick(b.id); }}
          onPointerOver={(e) => { e.stopPropagation(); onHover(b.id); }} onPointerOut={() => onHover(null)}>
          {shapes[b.shape].map((p, k) => <mesh key={k} geometry={geometryOf(p)} material={b.paint[p.tint]} position={p.at} />)}
        </group>
      ))}
      <instancedMesh ref={packets} args={[undefined, undefined, MAX_ROUTES * (TRAIL + 1)]} frustumCulled={false}>
        <sphereGeometry args={[0.3, 20, 14]} /><meshBasicMaterial toneMapped={false} />
      </instancedMesh>
    </>
  );
}

export default function ExplorerScene(props: SceneProps) {
  return (
    <Canvas orthographic flat dpr={[1, 1.75]} camera={{ near: 1, far: 200, position: [50, 50, 50], zoom: 20 }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      frameloop={!props.active ? "never" : props.calm ? "demand" : "always"}
      onPointerMissed={() => props.onPick(null)} aria-hidden>
      <System {...props} />
    </Canvas>
  );
}
