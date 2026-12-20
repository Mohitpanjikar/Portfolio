"use client";
import dynamic from "next/dynamic";
import Image from "next/image";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { AnimatePresence, motion } from "motion/react";
import confetti from "canvas-confetti";
import { EMAIL, links } from "@/lib/data";
import { LANES, STARTS, type Start } from "@/lib/sorts";
import { setPlain, useCalm, useDark, usePlain } from "@/lib/store";
import { Pen } from "./pen";
import { ThemeButton } from "./site-dock";

const RaceScene = dynamic(() => import("./race-scene"), { ssr: false });

const why: Record<Start, Record<string, string>> = {
  "nearly sorted": { insertion: "Almost nothing to move, so the simple one wins." },
  backwards: { merge: "Merge doesn’t care what order it starts in." },
  shuffled: { merge: "It asks the fewest questions.", quick: "It got lucky with its pivots." },
};

const useSmall = () =>
  useSyncExternalStore(
    (cb) => { const m = matchMedia("(max-width: 700px)"); m.addEventListener("change", cb); return () => m.removeEventListener("change", cb); },
    () => matchMedia("(max-width: 700px)").matches,
    () => false,
  );

function Clock() {
  const [t, setT] = useState("");
  useEffect(() => {
    const f = new Intl.DateTimeFormat("en-IN", { timeZone: "Asia/Kolkata", hour: "numeric", minute: "2-digit", hour12: true });
    const tick = () => setT(f.format(new Date()));
    const first = setTimeout(tick), id = setInterval(tick, 10_000);
    return () => { clearTimeout(first); clearInterval(id); };
  }, []);
  return <>{t ? `Pune, ${t}` : "Pune, India"}</>;
}

function PlainSwitch() {
  const plain = usePlain();
  return (
    <div className="no-print relative ml-auto flex items-center gap-2 text-[13px] text-soft sm:gap-2.5 sm:text-sm">
      <ThemeButton className="-my-2 mr-1 grid size-11 place-items-center rounded-full hover:text-foreground max-sm:hidden [&_svg]:size-5" />
      <span id="plain-label">Plain mode</span>
      <button type="button" role="switch" aria-checked={plain} aria-labelledby="plain-label" onClick={() => setPlain(!plain)}
        className="relative h-6 w-11 rounded-full bg-rule transition-colors after:absolute after:top-0.5 after:left-0.5 after:size-5 after:rounded-full after:bg-white after:shadow-sm after:transition-transform before:absolute before:-inset-2.5 aria-checked:bg-pen aria-checked:after:translate-x-5" />
      <span aria-hidden className="fun absolute top-full right-0 mt-1 -rotate-3 whitespace-nowrap font-hand text-[17px] leading-none text-mark">in a hurry? ↑</span>
    </div>
  );
}

export function Hero() {
  const plain = usePlain(), calm = useCalm(), dark = useDark(), small = useSmall();
  const [race, setRace] = useState<{ id: number; start: Start }>({ id: 0, start: "shuffled" });
  const [bet, setBet] = useState<number | null>(null);
  const [places, setPlaces] = useState<number[]>([0, 0, 0, 0, 0]);
  const [visible, setVisible] = useState(true);
  const counters = useRef<(HTMLElement | null)[]>([]);
  const stage = useRef<HTMLDivElement>(null);
  const winner = places.indexOf(1);
  const over = places.every(Boolean);

  const restart = useCallback((pick: number | null) => {
    setBet(pick);
    setPlaces([0, 0, 0, 0, 0]);
    setRace((r) => {
      // A bet is taken on the order shown. Otherwise move on to the next starting order.
      const next = pick === null ? STARTS[(STARTS.indexOf(r.start) + 1) % STARTS.length] : r.start;
      return { id: r.id + 1, start: next };
    });
  }, []);

  const onFinish = useCallback((lane: number, place: number) => {
    setPlaces((p) => p.map((v, i) => (i === lane ? place : v)));
  }, []);

  useEffect(() => {
    if (winner < 0 || bet !== winner || calm) return;
    const r = stage.current?.getBoundingClientRect();
    const cs = getComputedStyle(document.documentElement);
    confetti({
      particleCount: 130, spread: 100, startVelocity: 42, shapes: ["square"], scalar: 0.9, disableForReducedMotion: true,
      colors: LANES.map((_, i) => cs.getPropertyValue(`--lane-${i + 1}`).trim()),
      origin: { x: 0.5, y: r ? Math.min(0.9, (r.top + r.height * 0.55) / innerHeight) : 0.6 },
    });
  }, [winner, bet, calm]);

  useEffect(() => {
    if (!over || calm) return;
    const id = setTimeout(() => restart(null), 6000);
    return () => clearTimeout(id);
  }, [over, calm, restart]);

  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, [plain]);

  let line: React.ReactNode = <>Starting order: <b className="font-semibold text-foreground">{race.start}</b>. Who finishes first?</>;
  if (winner >= 0) {
    const w = LANES[winner];
    const told = bet === null ? `${w.name} wins.` : bet === winner ? `✓ ${w.name} wins. You called it!` : `✗ ${w.name} wins, not ${LANES[bet].name.toLowerCase()}.`;
    line = <span className="font-hand text-[19px] text-mark">{told} {why[race.start][w.id] ?? ""}</span>;
  } else if (bet !== null) {
    line = <>You’re on <b className="font-semibold text-foreground">{LANES[bet].name}</b>. Starting order: {race.start}.</>;
  }

  return (
    <section id="top" aria-label="Introduction" className="relative overflow-clip">
      <div className="col relative z-10 pt-7 sm:pt-8">
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-3 sm:gap-x-3.5">
          <Image src="/mohit.jpg" alt="Mohit Panjikar, smiling, in glasses and a white shirt" width={52} height={52} priority className="size-13 rounded-full object-cover object-[50%_20%]" />
          <div className="leading-snug">
            <h1 className="text-[17px] font-semibold">Mohit Panjikar</h1>
            <p className="text-[15px] text-soft">Software Developer <span className="whitespace-nowrap max-sm:block"><span className="max-sm:hidden">· </span><Clock /></span></p>
          </div>
          <PlainSwitch />
        </div>

        <div className="mt-9">
          <p className="fun mb-3 font-serif text-[clamp(30px,5vw,44px)] leading-[1.08] tracking-[-0.02em] italic">So, tell me about yourself.</p>
          <p className="relative max-w-[40em] text-[17.5px] sm:text-[18.5px]">
            I build software, and I teach people how it works. At <span className="mx-1.5"><Pen action="circle">Winjit Technologies</Pen></span> I’ve worked on City Union Bank’s admin portal, from the React screens through the REST APIs to the Oracle database.
          </p>
          <p className="relative mt-4 max-w-[40em] text-[17.5px] text-soft sm:text-[18.5px]">
            Before that I taught data structures and algorithms at D Y Patil International University, where I mentored <span className="text-foreground"><Pen>1000+ students</Pen></span>. I still help people get through placements, on YouTube, Telegram and Topmate.
          </p>
          <p className="no-print mt-5 flex flex-wrap gap-2.5">
            <a href={links.topmate} target="_blank" rel="noopener" className="inline-flex h-11 items-center rounded-lg bg-foreground px-5 text-[15px] font-medium text-background transition-transform hover:-translate-y-0.5 active:translate-y-0">Book a call</a>
            <a href={`mailto:${EMAIL}`} className="inline-flex h-11 items-center rounded-lg border bg-background px-5 text-[15px] font-medium transition-[transform,border-color] hover:-translate-y-0.5 hover:border-foreground active:translate-y-0">Send an email</a>
          </p>
        </div>
      </div>

      <div ref={stage} className="fun no-print relative -mt-14 sm:-mt-20">
        <div className="h-[clamp(330px,52svh,580px)] w-full [mask-image:linear-gradient(transparent,#000_9%,#000_92%,transparent)]">
          {!plain && <RaceScene race={race} small={small} calm={calm} dark={dark} active={visible} counters={counters} onFinish={onFinish} />}
        </div>
        <div className="wide relative z-10 -mt-6 pb-4 text-center">
          <div className="flex min-h-8 items-center justify-center text-[15px] text-soft" aria-live="polite">
            <AnimatePresence mode="wait" initial={false}>
              <motion.p key={`${race.id}-${winner >= 0}`} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.18 }} className="leading-snug text-balance">{line}</motion.p>
            </AnimatePresence>
          </div>
          <div role="group" aria-label="Bet on a sorting algorithm" className="mt-3 flex flex-wrap justify-center gap-2">
            {LANES.map((l, i) => (
              <button key={l.id} type="button" aria-pressed={bet === i} onClick={() => restart(i)}
                className="group flex h-11 items-center gap-2 rounded-full border bg-background pr-3.5 pl-3 text-[15px] font-medium transition-[transform,border-color,box-shadow] hover:-translate-y-0.5 hover:border-foreground active:translate-y-0 aria-pressed:border-foreground aria-pressed:shadow-[inset_0_0_0_1px_var(--foreground)]">
                <span className="size-3 rounded-[3px]" style={{ background: `var(--lane-${i + 1})` }} />
                {l.name}
                <span ref={(el) => { counters.current[i] = el; }} className="min-w-[2ch] text-right text-sm font-normal text-soft tabular-nums" aria-label="comparisons">0</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
