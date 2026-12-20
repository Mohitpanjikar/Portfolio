"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Trash2, Undo2 } from "lucide-react";
import { scribble, useDark } from "@/lib/store";

type Ink = "pen" | "mark" | "hi";
type Stroke = { ink: Ink; pts: [number, number][] };
const inks: { id: Ink; label: string }[] = [{ id: "pen", label: "Blue pen" }, { id: "mark", label: "Red pen" }, { id: "hi", label: "Highlighter" }];

/** A pen for the whole page. Strokes are kept in page coordinates, measured from
    the centre line, so they scroll with the content they were drawn on. */
export function Scribble() {
  const on = scribble.use(), dark = useDark();
  const [ink, setInk] = useState<Ink>("mark");
  const [count, setCount] = useState(0);
  const canvas = useRef<HTMLCanvasElement>(null);
  const strokes = useRef<Stroke[]>([]);
  const live = useRef<Stroke | null>(null);
  const raf = useRef(0);

  const paint = useCallback(() => {
    raf.current = 0;
    const cv = canvas.current, g = cv?.getContext("2d");
    if (!cv || !g) return;
    const d = Math.min(2, devicePixelRatio), w = innerWidth, h = innerHeight;
    if (cv.width !== Math.round(w * d) || cv.height !== Math.round(h * d)) { cv.width = Math.round(w * d); cv.height = Math.round(h * d); }
    g.setTransform(d, 0, 0, d, 0, 0);
    g.clearRect(0, 0, w, h);
    g.translate(document.documentElement.clientWidth / 2, -scrollY);
    g.lineCap = g.lineJoin = "round";
    const cs = getComputedStyle(document.documentElement);
    for (const s of live.current ? [...strokes.current, live.current] : strokes.current) {
      const p = s.pts;
      g.strokeStyle = cs.getPropertyValue(`--${s.ink}`);
      g.lineWidth = s.ink === "hi" ? 20 : 3.2;
      g.globalAlpha = s.ink === "hi" ? 0.8 : 0.92;
      g.beginPath();
      g.moveTo(p[0][0], p[0][1]);
      if (p.length === 1) g.lineTo(p[0][0] + 0.1, p[0][1]);
      for (let i = 1; i < p.length - 1; i++) g.quadraticCurveTo(p[i][0], p[i][1], (p[i][0] + p[i + 1][0]) / 2, (p[i][1] + p[i + 1][1]) / 2);
      if (p.length > 1) g.lineTo(p[p.length - 1][0], p[p.length - 1][1]);
      g.stroke();
    }
    g.globalAlpha = 1;
  }, []);
  const ask = useCallback(() => { if (!raf.current) raf.current = requestAnimationFrame(paint); }, [paint]);

  useEffect(() => { ask(); }, [dark, count, on, ask]);
  useEffect(() => {
    if (!on && !count) return;
    addEventListener("scroll", ask, { passive: true });
    addEventListener("resize", ask);
    return () => { removeEventListener("scroll", ask); removeEventListener("resize", ask); };
  }, [on, count, ask]);
  useEffect(() => {
    if (!on) return;
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") scribble.set(false);
      if ((e.metaKey || e.ctrlKey) && e.key === "z") { e.preventDefault(); strokes.current.pop(); setCount(strokes.current.length); }
    };
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  }, [on]);

  const at = (e: { clientX: number; clientY: number }): [number, number] => [e.clientX - document.documentElement.clientWidth / 2, e.clientY + scrollY];
  const stop = () => { if (live.current) { strokes.current.push(live.current); live.current = null; setCount(strokes.current.length); } };

  return (
    <div className="fun no-print">
      <canvas ref={canvas} aria-hidden hidden={!on && !count}
        onPointerDown={(e) => { if (e.button) return; e.currentTarget.setPointerCapture(e.pointerId); live.current = { ink, pts: [at(e)] }; ask(); }}
        onPointerMove={(e) => { if (!live.current) return; const more = e.nativeEvent.getCoalescedEvents?.() ?? []; (more.length ? more : [e]).forEach((m) => live.current!.pts.push(at(m))); ask(); }}
        onPointerUp={stop} onPointerCancel={stop}
        className={`fixed inset-0 z-30 size-full mix-blend-multiply dark:mix-blend-screen ${on ? "cursor-crosshair touch-none" : "pointer-events-none"}`} />
      <AnimatePresence>
        {on && (
          <motion.div role="toolbar" aria-label="Drawing tools" initial={{ y: 90, x: "-50%" }} animate={{ y: 0, x: "-50%" }} exit={{ y: 90, x: "-50%" }} transition={{ type: "spring", stiffness: 320, damping: 30 }}
            className="fixed bottom-[max(16px,env(safe-area-inset-bottom))] left-1/2 z-50 flex items-center gap-1 rounded-2xl border bg-page p-1.5 shadow-[0_14px_40px_-16px_rgb(10_20_50/.5)]">
            {inks.map((i) => (
              <button key={i.id} type="button" aria-label={i.label} title={i.label} aria-pressed={ink === i.id} onClick={() => setInk(i.id)} className="grid size-11 place-items-center rounded-xl aria-pressed:bg-muted">
                <span className="size-6 rounded-full transition-transform" style={{ background: `var(--${i.id})`, transform: ink === i.id ? "scale(1.15)" : "scale(.8)" }} />
              </button>
            ))}
            <span className="mx-1 h-6 w-px bg-rule" />
            <button type="button" aria-label="Undo" title="Undo" disabled={!count} onClick={() => { strokes.current.pop(); setCount(strokes.current.length); }} className="grid size-11 place-items-center rounded-xl hover:bg-muted disabled:opacity-30"><Undo2 className="size-5" /></button>
            <button type="button" aria-label="Clear the page" title="Clear the page" disabled={!count} onClick={() => { strokes.current = []; setCount(0); }} className="grid size-11 place-items-center rounded-xl hover:bg-muted disabled:opacity-30"><Trash2 className="size-5" /></button>
            <button type="button" onClick={() => scribble.set(false)} className="h-11 rounded-xl bg-foreground px-4 text-[15px] font-medium text-background">Done</button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
