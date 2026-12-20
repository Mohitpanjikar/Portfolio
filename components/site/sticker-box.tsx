"use client";
import { useCallback, useEffect, useRef } from "react";
import Image from "next/image";
import Matter from "matter-js";
import { stickers } from "@/lib/data";
import { useCalm } from "@/lib/store";

const { Bodies, Body, Composite, Constraint, Engine, Sleeping } = Matter;
const sizes = ["size-[58px] sm:size-[78px]", "size-[68px] sm:size-[96px]", "size-[62px] sm:size-[86px]", "size-[74px] sm:size-[106px]"];
const STEP = 1000 / 60, MAX_SPEED = 42;

/** Every logo sticker is a DOM element driven by a Matter.js body. */
export function StickerBox() {
  const calm = useCalm();
  const box = useRef<HTMLDivElement>(null);
  const els = useRef<(HTMLButtonElement | null)[]>([]);
  const api = useRef<{ shake: () => void; grab: (i: number, e: React.PointerEvent) => void; nudge: (i: number) => void } | null>(null);

  useEffect(() => {
    const host = box.current;
    if (!host) return;
    const engine = Engine.create({ enableSleeping: true, gravity: { x: 0, y: 1.1 } });
    let W = host.clientWidth, H = host.clientHeight, raf = 0, last = 0, debt = 0, visible = false, dropped = false, settled = false, dead = false;
    let held: Matter.Constraint | null = null;

    const bodies = els.current.map((el, i) => {
      const w = el?.offsetWidth ?? 80, h = el?.offsetHeight ?? 40;
      const x = 40 + w / 2 + Math.random() * Math.max(1, W - w - 80);
      return Bodies.rectangle(x, -60 - i * 46, w, h, { chamfer: { radius: 14 }, restitution: 0.32, friction: 0.5, frictionAir: 0.012, density: 0.0016, angle: (Math.random() - 0.5) * 0.9 });
    });
    let walls: Matter.Body[] = [];
    const build = () => {
      Composite.remove(engine.world, walls);
      const o = { isStatic: true, friction: 0.8 }, t = 200;
      walls = [
        Bodies.rectangle(W / 2, H + t / 2, W + 2 * t, t, o),
        Bodies.rectangle(-t / 2, H / 2 - 1500, t, H + 4000, o),
        Bodies.rectangle(W + t / 2, H / 2 - 1500, t, H + 4000, o),
      ];
      Composite.add(engine.world, walls);
    };
    const paint = () => bodies.forEach((b, i) => {
      const el = els.current[i];
      if (el) { el.style.transform = `translate(${b.position.x - el.offsetWidth / 2}px, ${b.position.y - el.offsetHeight / 2}px) rotate(${b.angle}rad)`; el.style.visibility = "visible"; }
    });
    // However hard a sticker is thrown, it can't tunnel through a wall or leave for good.
    const contain = () => bodies.forEach((b) => {
      const v = Math.hypot(b.velocity.x, b.velocity.y);
      if (v > MAX_SPEED) Body.setVelocity(b, { x: (b.velocity.x / v) * MAX_SPEED, y: (b.velocity.y / v) * MAX_SPEED });
      const { x, y } = b.position;
      if (x < 0 || x > W || y > H) Body.setPosition(b, { x: Math.min(Math.max(x, 40), W - 40), y: Math.min(y, H - 40) });
      if (dropped && settled && y < -H) { Body.setPosition(b, { x: b.position.x, y: -H }); Body.setVelocity(b, { x: b.velocity.x, y: 0 }); }
    });
    const frame = (t: number) => {
      raf = 0;
      debt = Math.min(debt + (t - last || 0), 100); last = t;
      while (debt >= STEP) { Engine.update(engine, STEP); contain(); debt -= STEP; }
      paint();
      if (!settled) settled = bodies.every((b) => b.position.y > 0);
      if (held || bodies.some((b) => !b.isSleeping)) run();
    };
    const run = () => { if (!raf && visible && !dead) { last = performance.now(); raf = requestAnimationFrame(frame); } };
    const drop = () => {
      if (dropped) return;
      dropped = true;
      build();
      Composite.add(engine.world, bodies);
      if (calm) { for (let i = 0; i < 900; i++) Engine.update(engine, STEP); settled = true; paint(); }
    };
    const wake = () => { bodies.forEach((b) => Sleeping.set(b, false)); run(); };

    const local = (e: PointerEvent | React.PointerEvent) => { const r = host.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
    const move = (e: PointerEvent) => { if (held) { held.pointA = local(e); run(); } };
    const release = () => { if (held) { Composite.remove(engine.world, held); held = null; } };
    api.current = {
      grab: (i, e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        const b = bodies[i], p = local(e);
        wake();
        // Hold the sticker by the exact spot that was grabbed, so it swings from there.
        held = Constraint.create({ pointA: p, bodyB: b, pointB: { x: p.x - b.position.x, y: p.y - b.position.y }, stiffness: 0.12, damping: 0.1, length: 0 });
        Composite.add(engine.world, held);
        run();
      },
      nudge: (i) => { wake(); Body.setVelocity(bodies[i], { x: (Math.random() - 0.5) * 8, y: -12 }); },
      shake: () => { wake(); bodies.forEach((b) => { Body.setVelocity(b, { x: (Math.random() - 0.5) * 22, y: -10 - Math.random() * 12 }); Body.setAngularVelocity(b, (Math.random() - 0.5) * 0.4); }); },
    };
    host.addEventListener("pointermove", move);
    host.addEventListener("pointerup", release);
    host.addEventListener("pointercancel", release);

    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (e.intersectionRatio > 0.3) drop(); if (visible && dropped) run(); }, { threshold: [0, 0.35] });
    io.observe(host);
    const ro = new ResizeObserver(() => {
      if (host.clientWidth === W && host.clientHeight === H) return;
      W = host.clientWidth; H = host.clientHeight;
      if (!dropped) return;
      build();
      bodies.forEach((b) => Body.setPosition(b, { x: Math.min(Math.max(b.position.x, 50), W - 50), y: Math.min(b.position.y, H - 30) }));
      wake();
    });
    ro.observe(host);
    return () => {
      dead = true; cancelAnimationFrame(raf); io.disconnect(); ro.disconnect();
      host.removeEventListener("pointermove", move); host.removeEventListener("pointerup", release); host.removeEventListener("pointercancel", release);
      Engine.clear(engine);
    };
  }, [calm]);

  const grab = useCallback((i: number) => (e: React.PointerEvent) => api.current?.grab(i, e), []);

  return (
    <div className="fun no-print relative">
      <div ref={box} className="paper-grid relative h-[500px] overflow-hidden sm:h-[440px] rounded-2xl border bg-page">
        {stickers.map((s, i) => (
          <button key={s.name} type="button" ref={(el) => { els.current[i] = el; }} onPointerDown={grab(i)} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); api.current?.nudge(i); } }}
            aria-label={s.name} title={s.name} style={{ visibility: "hidden" }}
            className={`absolute top-0 left-0 grid cursor-grab touch-none place-items-center rounded-[18px] border border-black/10 bg-white shadow-[0_4px_10px_-3px_rgb(20_40_90/.35)] select-none will-change-transform active:cursor-grabbing sm:rounded-[22px] ${sizes[(i * 7) % sizes.length]}`}>
            <Image src={s.logo} alt="" width={64} height={64} unoptimized draggable={false} className="pointer-events-none size-[62%] object-contain" />
          </button>
        ))}
      </div>
      <button type="button" onClick={() => api.current?.shake()} className="absolute top-4 right-4 h-11 rounded-lg border bg-page px-4 text-[15px] font-medium hover:border-foreground">Shake it</button>
      <span aria-hidden className="absolute top-5 left-5 -rotate-2 font-hand text-[19px] text-mark">pick one up and throw it</span>
    </div>
  );
}
