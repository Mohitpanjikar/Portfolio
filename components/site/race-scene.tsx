"use client";
/* The frame loop writes straight into GPU buffers and the camera 60 times a second.
   That is how Three.js works, so React's immutability rule does not apply in this file. */
/* eslint-disable react-hooks/immutability */
import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { advance, createRace, LANES, type Race, type Start } from "@/lib/sorts";

/* World units: one graph-paper square is CELL wide. */
const CELL = 0.5, PITCH = 1.5, WIDTH = 1, DEPTH = 1.5, LANE = 3, MAX_H = 12, RATE = 34, FOV = 22;
const L = LANES.length;
const PLACES = ["", "1st", "2nd", "3rd", "4th", "5th"];

export type SceneProps = {
  race: { id: number; start: Start };
  small: boolean;
  calm: boolean;
  dark: boolean;
  active: boolean;
  counters: React.RefObject<(HTMLElement | null)[]>;
  onFinish: (lane: number, place: number) => void;
};

const cssColor = (name: string) =>
  new THREE.Color(getComputedStyle(document.documentElement).getPropertyValue(name).trim() || "#000").convertLinearToSRGB();

const barVertex = /* glsl */ `
  attribute vec4 iPos;            // x, z, seed, lane
  attribute vec3 iState;          // height, lift, active
  uniform vec3 uLane[${L}];
  varying vec2 vCell; varying vec3 vColor; varying float vSeed; varying float vActive; varying float vLight; varying float vTop;
  void main() {
    vec3 p = vec3(position.x * ${WIDTH.toFixed(2)}, position.y * iState.x, position.z * ${DEPTH.toFixed(2)});
    vec3 n = normal;
    vec2 along = vec2((position.x + .5) * ${WIDTH.toFixed(2)}, (position.z + .5) * ${DEPTH.toFixed(2)});
    vTop = step(.5, n.y);
    vCell = (n.y > .5 ? along : abs(n.x) > .5 ? vec2(along.y, p.y) : vec2(along.x, p.y)) / ${CELL.toFixed(2)};
    vLight = n.y > .5 ? 1. : abs(n.x) > .5 ? .78 : 1.;
    vSeed = iPos.z + dot(abs(n), vec3(1., 2., 3.));
    vActive = iState.z;
    vColor = uLane[int(iPos.w + .5)];
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p + vec3(iPos.x, iState.y, iPos.y), 1.);
  }`;
const barFragment = /* glsl */ `
  uniform vec3 uPaper; uniform vec3 uInk;
  varying vec2 vCell; varying vec3 vColor; varying float vSeed; varying float vActive; varying float vLight; varying float vTop;
  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  void main() {
    vec2 f = fract(vCell), w = fwidth(vCell) * 1.4;
    vec2 m = smoothstep(vec2(.06), vec2(.06) + w, f) * smoothstep(vec2(.06), vec2(.06) + w, 1. - f);
    float shade = .62 + .38 * hash(floor(vCell) + vSeed);       // uneven, like squares filled in by hand
    vec3 ink = mix(vColor, uInk, vActive);
    vec3 col = mix(uPaper, ink, shade * mix(1., .62, vTop)) * vLight;
    gl_FragColor = vec4(mix(uPaper * mix(.94, 1., vLight), col, m.x * m.y), 1.);
  }`;
const groundVertex = /* glsl */ `varying vec2 vP; void main() { vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`;
const groundFragment = /* glsl */ `
  uniform vec3 uGrid; uniform vec2 uSize; varying vec2 vP;
  void main() {
    vec2 c = vP / ${CELL.toFixed(2)}, w = fwidth(c);
    vec2 d = abs(fract(c - .5) - .5) / w;
    float line = 1. - min(min(d.x, d.y), 1.);
    line *= 1. - smoothstep(.35, .9, max(w.x, w.y));
    float r = length(vP / uSize);
    gl_FragColor = vec4(uGrid, line * (1. - smoothstep(.55, 1., r)));
  }`;

/** Handwriting on the ground: a canvas texture drawn with the site's pen font. */
function writeOn(tex: THREE.CanvasTexture, text: string, color: string, align: CanvasTextAlign) {
  const c = tex.image as HTMLCanvasElement, g = c.getContext("2d")!;
  g.clearRect(0, 0, c.width, c.height);
  if (text) {
    const family = getComputedStyle(document.documentElement).getPropertyValue("--font-kalam") || "cursive";
    g.font = `700 104px ${family}`;
    g.fillStyle = color; g.textAlign = align; g.textBaseline = "middle";
    g.fillText(text, align === "right" ? c.width - 10 : align === "center" ? c.width / 2 : 10, c.height / 2 + 10);
  }
  tex.needsUpdate = true;
}
function makeTexture() {
  const c = document.createElement("canvas");
  c.width = 512; c.height = 160;
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.NoColorSpace; t.anisotropy = 8;
  return t;
}

function Bars({ race, small, calm, dark, counters, onFinish }: SceneProps) {
  const n = small ? 18 : 30;
  const count = n * L;
  const span = n * PITCH;
  const { camera, size, invalidate, gl } = useThree();

  const world = useMemo(() => {
    const box = new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0);
    const geo = new THREE.InstancedBufferGeometry();
    geo.index = box.index;
    geo.setAttribute("position", box.getAttribute("position"));
    geo.setAttribute("normal", box.getAttribute("normal"));
    geo.instanceCount = count;
    const pos = new Float32Array(count * 4), state = new Float32Array(count * 3);
    for (let l = 0; l < L; l++) for (let i = 0; i < n; i++) {
      const k = l * n + i;
      pos.set([(i - (n - 1) / 2) * PITCH, (l - (L - 1) / 2) * LANE, (k * 7.31) % 97, l], k * 4);
    }
    const iState = new THREE.InstancedBufferAttribute(state, 3).setUsage(THREE.DynamicDrawUsage);
    geo.setAttribute("iPos", new THREE.InstancedBufferAttribute(pos, 4));
    geo.setAttribute("iState", iState);
    const bars = new THREE.ShaderMaterial({
      vertexShader: barVertex, fragmentShader: barFragment,
      uniforms: { uLane: { value: LANES.map(() => new THREE.Color()) }, uPaper: { value: new THREE.Color() }, uInk: { value: new THREE.Color() } },
    });
    const ground = new THREE.ShaderMaterial({
      vertexShader: groundVertex, fragmentShader: groundFragment, transparent: true, depthWrite: false,
      uniforms: { uGrid: { value: new THREE.Color() }, uSize: { value: new THREE.Vector2(span * 0.95, 26) } },
    });
    const names = LANES.map(makeTexture), places = LANES.map(makeTexture);
    return { geo, pos, state, iState, bars, ground, names, places };
  }, [n, count, span]);
  useEffect(() => () => { world.geo.dispose(); world.bars.dispose(); world.ground.dispose(); [...world.names, ...world.places].forEach((t) => t.dispose()); }, [world]);

  const sim = useRef<{ race: Race | null; shown: Float32Array; lift: Float32Array; intro: number; wait: number }>({
    race: null, shown: new Float32Array(0), lift: new Float32Array(0), intro: 0, wait: 0,
  });

  // A new race: bars slide from wherever they are into the new starting order.
  useEffect(() => {
    const s = sim.current;
    if (s.shown.length !== count) { s.shown = new Float32Array(count); s.lift = new Float32Array(count); }
    s.race = createRace(n, MAX_H, race.start);
    s.wait = race.id === 0 ? 2.2 : 0.7;
    world.places.forEach((t) => writeOn(t, "", "#000", "left"));
    counters.current?.forEach((el) => { if (el) el.textContent = "0"; });
    if (calm) {
      s.race.running = true;
      while (s.race.running) advance(s.race, 0.05, RATE).forEach((l) => onFinish(l, s.race!.lanes[l].place));
      s.race.lanes.forEach((lane, l) => {
        lane.a.forEach((v, i) => { s.shown[l * n + i] = v; });
        const el = counters.current?.[l]; if (el) el.textContent = String(lane.steps);
      });
      s.intro = 1; s.race.clock = 99;
    }
    invalidate();
  }, [race, n, count, calm, world, counters, onFinish, invalidate]);

  // Colours and handwriting follow the theme.
  useEffect(() => {
    const u = world.bars.uniforms;
    LANES.forEach((_, i) => u.uLane.value[i].copy(cssColor(`--lane-${i + 1}`)));
    u.uPaper.value.copy(cssColor("--background"));
    u.uInk.value.copy(cssColor("--foreground"));
    world.ground.uniforms.uGrid.value.copy(cssColor("--grid"));
    let live = true;
    const write = () => {
      if (!live) return;
      const cs = getComputedStyle(document.documentElement);
      LANES.forEach((l, i) => writeOn(world.names[i], l.name.toLowerCase(), cs.getPropertyValue(`--lane-${i + 1}`), "right"));
      sim.current.race?.lanes.forEach((lane, i) => lane.place && writeOn(world.places[i], PLACES[lane.place], cs.getPropertyValue(`--lane-${i + 1}`), "center"));
      invalidate();
    };
    write();
    const family = getComputedStyle(document.documentElement).getPropertyValue("--font-kalam");
    document.fonts.load(`700 104px ${family}`).then(write, () => {});
    return () => { live = false; };
  }, [dark, world, invalidate]);

  const aim = useRef({ x: 999, z: 999, px: 0, py: 0, inside: false });
  useEffect(() => {
    const el = gl.domElement.parentElement?.parentElement ?? gl.domElement;
    const move = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      const r = gl.domElement.getBoundingClientRect();
      aim.current.px = ((e.clientX - r.left) / r.width) * 2 - 1;
      aim.current.py = -((e.clientY - r.top) / r.height) * 2 + 1;
      aim.current.inside = true;
    };
    const leave = () => { aim.current.inside = false; };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    return () => { el.removeEventListener("pointermove", move); el.removeEventListener("pointerleave", leave); };
  }, [gl]);

  const ray = useMemo(() => ({ caster: new THREE.Raycaster(), plane: new THREE.Plane(new THREE.Vector3(0, 1, 0), -1.5), hit: new THREE.Vector3(), ndc: new THREE.Vector2(), look: new THREE.Vector3(), tilt: new THREE.Vector2() }), []);

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.05), s = sim.current, r = s.race;
    if (!r) return;
    s.intro = Math.min(1, s.intro + dt / 2.4);
    if (s.wait > 0) { s.wait -= dt; if (s.wait <= 0) r.running = true; }
    if (!calm) {
      for (const l of advance(r, dt, RATE)) {
        const place = r.lanes[l].place;
        writeOn(world.places[l], PLACES[place], getComputedStyle(document.documentElement).getPropertyValue(`--lane-${l + 1}`), "center");
        onFinish(l, place);
      }
      r.lanes.forEach((lane, l) => { const el = counters.current?.[l]; if (el) el.textContent = String(lane.steps); });
    }

    // Camera: starts looking straight down at flat paper, then swings into the scene.
    const e = 1 - Math.pow(1 - s.intro, 4);
    const scroll = Math.min(1, window.scrollY / Math.max(1, window.innerHeight));
    const aspect = size.width / size.height;
    ray.tilt.x += ((aim.current.inside ? aim.current.px : 0) - ray.tilt.x) * (1 - Math.exp(-dt * 4));
    ray.tilt.y += ((aim.current.inside ? aim.current.py : 0) - ray.tilt.y) * (1 - Math.exp(-dt * 4));
    const elev = THREE.MathUtils.lerp(1.555, (small ? 0.78 : 0.6) - scroll * 0.36 - ray.tilt.y * 0.05, e);
    const azim = THREE.MathUtils.lerp(0, -0.3 + scroll * 0.75 + ray.tilt.x * 0.12, e);
    const half = Math.tan(THREE.MathUtils.degToRad(FOV / 2));
    const dist = Math.max((span + (small ? 13.5 : 13)) / (2 * half * aspect), (small ? 17 : 11.6) / half);
    ray.look.set(small ? -1.5 : -2.4, small ? 0.6 : 1.6, 0);
    camera.position.set(ray.look.x + Math.sin(azim) * Math.cos(elev) * dist, ray.look.y + Math.sin(elev) * dist, Math.cos(azim) * Math.cos(elev) * dist);
    camera.lookAt(ray.look);

    // Bars rise under the cursor.
    if (aim.current.inside && s.intro > 0.9) {
      ray.ndc.set(aim.current.px, aim.current.py);
      ray.caster.setFromCamera(ray.ndc, camera);
      if (ray.caster.ray.intersectPlane(ray.plane, ray.hit)) { aim.current.x = ray.hit.x; aim.current.z = ray.hit.z; }
    } else { aim.current.x = 999; }

    const ease = 1 - Math.exp(-dt * 16), soft = 1 - Math.exp(-dt * 9);
    for (let l = 0; l < L; l++) {
      const lane = r.lanes[l], since = lane.doneAt < 0 ? -1 : r.clock - lane.doneAt;
      for (let i = 0; i < n; i++) {
        const k = l * n + i;
        s.shown[k] += (lane.a[i] - s.shown[k]) * ease;
        const dx = world.pos[k * 4] - aim.current.x, dz = world.pos[k * 4 + 1] - aim.current.z;
        let lift = 1.9 * Math.exp(-(dx * dx + dz * dz) / 9);
        if (since >= 0 && since < 2) { const w = i - since * n * 0.9; lift += 1.5 * Math.exp((-w * w) / 5); }
        s.lift[k] += (lift - s.lift[k]) * soft;
        const grow = calm ? 1 : THREE.MathUtils.smoothstep(s.intro * 1.7 - (i / n) * 0.5 - l * 0.04, 0, 0.6);
        const look = lane.look && (lane.look[0] === i || lane.look[1] === i) ? 1 : 0;
        world.state[k * 3] = Math.max(0.03, s.shown[k] * CELL * grow);
        world.state[k * 3 + 1] = s.lift[k];
        world.state[k * 3 + 2] = look;
      }
    }
    world.iState.needsUpdate = true;
  });

  const tw = 8, th = 2.5;
  return (
    <>
      <mesh rotation-x={-Math.PI / 2} position-y={-0.01} material={world.ground}><planeGeometry args={[span * 2, 56]} /></mesh>
      <mesh geometry={world.geo} material={world.bars} frustumCulled={false} />
      {LANES.map((lane, i) => {
        const z = (i - (L - 1) / 2) * LANE;
        return (
          <group key={lane.id}>
            <mesh rotation-x={-Math.PI / 2} position={[-span / 2 - tw / 2 - 0.4, 0.02, z]}><planeGeometry args={[tw, th]} /><meshBasicMaterial map={world.names[i]} transparent depthWrite={false} toneMapped={false} /></mesh>
            <sprite position={[span / 2 + (small ? 1.6 : 2.2), MAX_H * CELL * 0.72, z]} scale={[tw * 0.6, th * 0.6, 1]}><spriteMaterial map={world.places[i]} transparent depthTest={false} toneMapped={false} /></sprite>
          </group>
        );
      })}
    </>
  );
}

export default function RaceScene(props: SceneProps) {
  return (
    <Canvas
      flat linear
      dpr={[1, props.small ? 1.5 : 1.75]}
      camera={{ fov: FOV, near: 1, far: 300, position: [0, 60, 1] }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      frameloop={props.calm ? "demand" : props.active ? "always" : "never"}
      aria-hidden
    >
      <Bars {...props} />
    </Canvas>
  );
}
