"use client";
import dynamic from "next/dynamic";
import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Check, ChevronLeft, ChevronRight, Maximize, Minus, Pause, Play, Plus, Redo, RotateCcw, Undo } from "lucide-react";
import { lanes, places } from "@/lib/explorer/layout";
import { durationOf, marksAt, partsOf, simulations, type Simulation } from "@/lib/explorer/simulations";
import { layerById, links, nodes } from "@/lib/explorer/system";
import { useCalm, useDark } from "@/lib/store";
import { icons } from "./icons";
import { Details, Timeline } from "./panels";
import { PencilNote } from "./pencil-note";
import { follow, newView, pan, rotate, straighten } from "./view";

const Scene = dynamic(() => import("./scene"), { ssr: false });
const PANEL = 372;

const wideQuery = "(min-width: 1000px)";
const useWide = () => useSyncExternalStore(
  (cb) => { const m = matchMedia(wideQuery); m.addEventListener("change", cb); return () => m.removeEventListener("change", cb); },
  () => matchMedia(wideQuery).matches, () => true,
);
const button = "grid size-11 place-items-center rounded-lg border bg-page hover:border-foreground disabled:pointer-events-none disabled:opacity-35 [&_svg]:size-4.5";
const tool = "grid size-11 place-items-center hover:bg-muted [&_svg]:size-4.5";
const statusText = { down: "down", up: null, promoted: "new primary" } as const;

/** Splits a long name near its middle, so the label hugs the text. */
function twoLines(name: string) {
  if (name.length < 13) return name;
  const gaps = [...name].flatMap((c, i) => (c === " " ? [i] : [])), mid = name.length / 2;
  const at = gaps.sort((a, b) => Math.abs(a - mid) - Math.abs(b - mid))[0];
  return at ? `${name.slice(0, at)}\n${name.slice(at + 1)}` : name;
}

/** An explorable fintech system: click a component to see its job, or run a payment through it. */
export function Explorer() {
  const calm = useCalm(), dark = useDark(), wide = useWide();
  const [picked, setPicked] = useState<string | null>(null);
  const [sim, setSim] = useState<Simulation | null>(null);
  const [step, setStep] = useState(0);
  const [run, setRun] = useState(0);
  const [moving, setMoving] = useState(true);
  const [hover, setHover] = useState<string | null>(null);
  const [visible, setVisible] = useState(false);
  const view = useRef(newView()), stage = useRef<HTMLDivElement>(null), labels = useRef<HTMLDivElement>(null);
  const last = sim ? sim.steps.length - 1 : 0, now = sim?.steps[step];
  const playing = moving && !calm;

  useEffect(() => {
    if (!stage.current) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { rootMargin: "60px" });
    io.observe(stage.current);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!now || !playing || !visible || picked || step >= last) return;
    const id = setTimeout(() => setStep(step + 1), durationOf(now));
    return () => clearTimeout(id);
  }, [now, playing, visible, picked, step, last, run]);

  const { lit, hot, marks } = useMemo(() => {
    const on = sim ? marksAt(sim, step) : {};
    if (picked) {
      const hot = new Set(links.flatMap((l, i) => (l.from === picked || l.to === picked ? [i] : [])));
      return { hot, marks: on, lit: new Set([picked, ...[...hot].flatMap((i) => [links[i].from, links[i].to])]) };
    }
    if (!now) return { lit: null, hot: null, marks: on };
    const { ids, used } = partsOf(now);
    return { lit: ids, hot: used, marks: on };
  }, [picked, sim, now, step]);

  // Bring whatever matters now into view.
  useEffect(() => {
    const focus = picked ? [picked] : now ? [...partsOf(now).ids] : [];
    if (!focus.length) return;
    const spots = focus.map((id) => places[id]);
    // Follow the end of a long journey, where the action is.
    const route = !picked && now && now.routes.length === 1 && now.routes[0].via.length > 2 ? spots.slice(-2) : spots;
    view.current.toX = route.reduce((s, p) => s + p[0], 0) / route.length;
    view.current.toZ = route.reduce((s, p) => s + p[1], 0) / route.length;
    view.current.kick();
  }, [picked, now]);

  const pick = useCallback((id: string | null) => setPicked(id), []);
  const start = (s: Simulation) => { setPicked(null); setSim(s); setStep(0); setRun((n) => n + 1); setMoving(true); };
  const go = (n: number) => { setPicked(null); setStep(n); setRun((r) => r + 1); };
  const reset = () => { setPicked(null); setSim(null); setStep(0); setMoving(true); straighten(view.current); Object.assign(view.current, { zoom: 1, home: true }); view.current.kick(); };
  const zoom = (by: number) => { view.current.zoom *= by; view.current.kick(); };
  const turn = (by: number) => { rotate(view.current, by); view.current.kick(); };
  const fit = () => { straighten(view.current); Object.assign(view.current, { zoom: 0, toX: 0, toZ: 0 }); view.current.kick(); };

  // Mouse: drag to turn the board, or hold Shift (or the right button) to move it.
  // Touch: one finger moves along the board, two fingers zoom and turn. Up and down still scrolls the page.
  const hands = useRef(new Map<number, { x: number; y: number }>()), moved = useRef(0);
  const down = (e: React.PointerEvent) => { hands.current.set(e.pointerId, { x: e.clientX, y: e.clientY }); };
  const move = (e: React.PointerEvent) => {
    const was = hands.current.get(e.pointerId);
    if (!was) return;
    const v = view.current, dx = e.clientX - was.x, dy = e.clientY - was.y;
    const other = [...hands.current].find(([id]) => id !== e.pointerId)?.[1];
    moved.current += Math.abs(dx) + Math.abs(dy);
    if (moved.current < 6) return;
    if (!e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.setPointerCapture(e.pointerId);
    if (other) {
      v.zoom *= Math.hypot(e.clientX - other.x, e.clientY - other.y) / Math.max(1, Math.hypot(was.x - other.x, was.y - other.y));
      const twist = Math.atan2(e.clientY - other.y, e.clientX - other.x) - Math.atan2(was.y - other.y, was.x - other.x);
      rotate(v, Math.atan2(Math.sin(twist), Math.cos(twist)));
      pan(v, -dx / v.scale / 2, dy / v.scale / 2);
    } else if (e.pointerType === "touch") follow(v, -dx / v.scale);
    else if (e.shiftKey || e.buttons & 2) pan(v, -dx / v.scale, dy / v.scale);
    else rotate(v, -dx * 0.006, dy * 0.004);
    hands.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    v.kick();
  };
  const lift = (e: React.PointerEvent) => { hands.current.delete(e.pointerId); };
  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    // A plain wheel scrolls the page. Pinching a trackpad, or Ctrl and the wheel, zooms.
    const wheel = (e: WheelEvent) => { if (!e.ctrlKey && !e.metaKey) return; e.preventDefault(); view.current.zoom *= Math.exp(-e.deltaY * 0.008); view.current.kick(); };
    el.addEventListener("wheel", wheel, { passive: false });
    return () => el.removeEventListener("wheel", wheel);
  }, []);

  const route = useMemo(() => (now && !picked ? { key: `${run}-${step}`, routes: now.routes } : null), [now, picked, run, step]);
  const open = !!(picked || sim), ended = !!sim && step >= last;
  const panel = open && (
    <motion.aside key="panel" aria-label={picked ? "Component details" : "Simulation"} data-lenis-prevent={wide || undefined}
      initial={{ opacity: 0, x: wide && !calm ? 24 : 0 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: wide && !calm ? 24 : 0 }} transition={{ duration: 0.2 }}
      className="relative z-20 rounded-2xl border bg-page p-5 shadow-[0_24px_50px_-30px_rgb(20_40_90/.55)] max-[999px]:mx-5 max-[999px]:mt-3 min-[1000px]:absolute min-[1000px]:top-3 min-[1000px]:right-5 min-[1000px]:max-h-[calc(100%-24px)] min-[1000px]:w-[340px] min-[1000px]:overflow-y-auto">
      {picked ? <Details id={picked} onPick={pick} onClose={() => setPicked(null)} /> : sim && (
        <Timeline sim={sim} step={step} onStep={go} onClose={reset}>
          <div className="mt-2 flex items-center gap-2">
            <button type="button" aria-label="Previous step" disabled={!step} onClick={() => go(step - 1)} className={button}><ChevronLeft /></button>
            {!calm && <button type="button" aria-label={ended ? "Play again" : moving ? "Pause" : "Play"} onClick={() => { if (ended) start(sim); else setMoving(!moving); }} className={button}>{ended || !moving ? <Play /> : <Pause />}</button>}
            <button type="button" aria-label="Next step" disabled={ended} onClick={() => go(step + 1)} className={button}><ChevronRight /></button>
            <button type="button" onClick={reset} className="ml-auto flex h-11 items-center gap-2 rounded-lg px-2.5 text-[14px] text-soft hover:text-foreground"><RotateCcw aria-hidden className="size-4" />Reset</button>
          </div>
        </Timeline>
      )}
    </motion.aside>
  );

  return (
    <div className="fun no-print relative mt-10 pb-4" onKeyDown={(e) => { if (e.key === "Escape") { if (picked) setPicked(null); else if (sim) reset(); } }}>
      <div className="col relative z-10">
        <h2 className="text-[21px] leading-snug font-semibold tracking-[-0.01em]">How money moves through a fintech system</h2>
        <p className="mt-1 text-[16px] text-soft"><span className="pointer-coarse:hidden">Drag to turn the board, click a block to see its job, or run one of these.</span><span className="hidden pointer-coarse:inline">Tap a block to see its job, turn the board with two fingers, or run one of these.</span></p>
        <div role="group" aria-label="Run a simulation" className="mt-4 flex gap-2 max-sm:-mx-5 max-sm:overflow-x-auto max-sm:px-5 max-sm:pb-1 sm:flex-wrap">
          {simulations.map((s) => (
            <button key={s.id} type="button" aria-pressed={sim?.id === s.id} onClick={() => start(s)}
              className="h-11 shrink-0 rounded-full border bg-background px-4 text-[15px] font-medium transition-[transform,border-color] hover:-translate-y-0.5 hover:border-foreground active:translate-y-0 aria-pressed:border-foreground aria-pressed:bg-foreground aria-pressed:text-background">{s.name}</button>
          ))}
        </div>
      </div>

      {!wide && <PencilNote calm={calm} className="col mt-5" />}
      <div className="relative">
        <div ref={stage} onContextMenuCapture={(e) => { e.preventDefault(); e.stopPropagation(); }} onPointerDownCapture={() => { if (!hands.current.size) moved.current = 0; }} onPointerDown={down} onPointerMove={move} onPointerUp={lift} onPointerCancel={lift}
          onClickCapture={(e) => { if (e.detail && moved.current >= 6) { e.stopPropagation(); e.preventDefault(); } }}
          className={`relative mt-2 h-[clamp(400px,58svh,520px)] touch-pan-y overflow-hidden select-none min-[1000px]:h-[clamp(560px,84svh,800px)] ${hover ? "cursor-pointer" : "cursor-grab active:cursor-grabbing"}`}>
          <div className="absolute inset-0">
            <Scene view={view} labels={labels} lit={lit} hot={hot} marks={marks} run={route} hover={hover} moving={moving} calm={calm} dark={dark} active={visible} inset={open && wide ? PANEL : 0} onPick={pick} onHover={setHover} />
          </div>
          {wide && <PencilNote calm={calm} className={`pointer-events-none absolute top-4 right-7 w-[272px] transition-opacity duration-300 ${open ? "invisible opacity-0" : ""}`} />}
          {/* Hidden until the scene has loaded and put each label in its place. */}
          <div ref={labels} style={{ visibility: "hidden" }} className="pointer-events-none absolute inset-0">
            {lanes.map((l, i) => (
              <span key={l.id} data-lane={i} className="absolute top-0 left-0 text-[13px] leading-none font-semibold whitespace-nowrap" style={{ color: `var(${l.color})` }}>{l.name}</span>
            ))}
            {nodes.map((n) => {
              const Icon = icons[n.icon], on = !lit || lit.has(n.id) || hover === n.id;
              return (
                <span key={`${n.id}-icon`} aria-hidden data-badge={n.id} className={`absolute top-0 left-0 grid size-[26px] place-items-center rounded-[8px] border shadow-[0_3px_8px_-3px_rgb(20_40_90/.45)] transition-opacity duration-300 ${n.logo ? "bg-white" : "bg-page"} ${on ? "" : "opacity-55"}`}>
                  {/* eslint-disable-next-line @next/next/no-img-element -- a tiny local SVG */}
                  {n.logo ? <img src={n.logo} alt="" draggable={false} className="size-[18px] object-contain" /> : <Icon strokeWidth={2.1} className="size-[15px]" style={{ color: `var(${layerById[n.layer].color})` }} />}
                </span>
              );
            })}
            {nodes.map((n) => {
              const on = !lit || lit.has(n.id) || hover === n.id, note = marks[n.id] && statusText[marks[n.id]];
              return (
                <button key={n.id} type="button" data-tag={n.id} aria-pressed={picked === n.id} title={n.mine ? "I’ve worked on this" : undefined}
                  aria-label={`${n.name}, ${layerById[n.layer].name}${n.mine ? ", I’ve worked on this" : ""}${note ? `, ${note}` : ""}`}
                  onClick={() => pick(n.id)} onPointerEnter={() => setHover(n.id)} onPointerLeave={() => setHover(null)} onFocus={(e) => { if (e.currentTarget.matches(":focus-visible")) { [view.current.toX, view.current.toZ] = places[n.id]; view.current.kick(); } }}
                  className={`pointer-events-auto absolute top-0 left-0 flex items-center gap-1 rounded-md border bg-page/95 px-1.5 py-1 text-left text-[11.5px] leading-[1.1] font-medium whitespace-pre transition-[opacity,border-color] duration-300 hover:border-foreground aria-pressed:border-foreground ${on ? "" : "opacity-0 focus-visible:opacity-100"} ${note ? "border-current" : ""}`}
                  style={note ? { color: note === "down" ? "var(--mark)" : "var(--layer-6)" } : undefined}>
                  <span>{twoLines(n.name)}{note && <b className="block font-bold">{note}</b>}</span>
                  {n.mine && <Check aria-hidden strokeWidth={4} className="size-3 shrink-0 text-pen" />}
                </button>
              );
            })}
          </div>
          <div role="group" aria-label="View controls" onPointerDown={(e) => e.stopPropagation()} style={{ left: `calc((100% - ${open && wide ? PANEL : 0}px) / 2)` }}
            className="absolute top-3 z-10 flex -translate-x-1/2 divide-x overflow-hidden rounded-xl border bg-page shadow-[0_10px_24px_-18px_rgb(20_40_90/.6)] transition-[left] duration-300">
            <button type="button" aria-label="Zoom out" onClick={() => zoom(1 / 1.35)} className={tool}><Minus /></button>
            <button type="button" aria-label="Zoom in" onClick={() => zoom(1.35)} className={tool}><Plus /></button>
            <button type="button" aria-label="Turn left" onClick={() => turn(Math.PI / 4)} className={tool}><Undo /></button>
            <button type="button" aria-label="Turn right" onClick={() => turn(-Math.PI / 4)} className={tool}><Redo /></button>
            <button type="button" aria-label="Show the whole system" onClick={fit} className={tool}><Maximize /></button>
            {!calm && !sim && <button type="button" aria-label={moving ? "Pause the animation" : "Play the animation"} onClick={() => setMoving(!moving)} className={tool}>{moving ? <Pause /> : <Play />}</button>}
          </div>
        </div>
        <AnimatePresence>{panel}</AnimatePresence>
      </div>
      <p className="px-5 pt-3 text-center text-[13px] text-soft">A typical design I’ve simplified for learning. It’s all a simulation: no real bank, and no real payments.</p>
    </div>
  );
}
