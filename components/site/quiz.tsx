"use client";
import { useRef, useState } from "react";
import { motion } from "motion/react";
import confetti from "canvas-confetti";
import { links, quiz } from "@/lib/data";
import { useCalm } from "@/lib/store";

/** The interviewer stops asking for a moment. Marked in red pen. */
export function Quiz() {
  const calm = useCalm();
  const [at, setAt] = useState(0);
  const [score, setScore] = useState(0);
  const [pick, setPick] = useState<number | null>(null);
  const card = useRef<HTMLDivElement>(null), heading = useRef<HTMLParagraphElement>(null);
  const item = quiz[at], end = at >= quiz.length;

  const answer = (i: number) => { if (pick === null) { setPick(i); if (i === item.a) setScore((s) => s + 1); } };
  const go = (to: number) => {
    setAt(to); setPick(null);
    if (to === 0) setScore(0);
    heading.current?.focus({ preventScroll: true });
    if (to === quiz.length && score === quiz.length && !calm) {
      const r = card.current?.getBoundingClientRect();
      if (r) [0.2, 0.5, 0.8].forEach((f, i) => setTimeout(() => confetti({ particleCount: 70, spread: 80, startVelocity: 38, shapes: ["square"], origin: { x: (r.left + r.width * f) / innerWidth, y: (r.top + r.height * 0.4) / innerHeight } }), i * 160));
    }
  };

  return (
    <div ref={card} className="fun no-print relative mt-16 grid overflow-hidden rounded-2xl border bg-page sm:grid-cols-[1fr_200px]">
      <div className="min-h-[270px] p-6 sm:p-8">
        <p className="font-serif text-[28px] leading-tight tracking-[-0.015em] italic max-sm:pr-24">My turn to ask.</p>
        <p ref={heading} tabIndex={-1} className="mt-3 text-[19px] max-sm:mt-7 leading-snug font-semibold text-balance outline-none">
          {end ? (score === quiz.length ? "Full marks. You’re hired." : score >= 3 ? "Good. Revise a little and come back." : "See me after class.") : item.q}
        </p>
        {end ? (
          <div className="mt-5 flex flex-wrap gap-2.5">
            <a href={links.topmate} target="_blank" rel="noopener" className="inline-flex h-11 items-center rounded-lg bg-foreground px-5 text-[15px] font-medium text-background">Practise with me</a>
            <button type="button" onClick={() => go(0)} className="h-11 rounded-lg border px-5 text-[15px] font-medium hover:border-foreground">Try again</button>
          </div>
        ) : (
          <>
            <div className="mt-5 flex flex-wrap gap-2.5">
              {item.o.map((o, i) => {
                const right = pick !== null && i === item.a, wrong = pick === i && i !== item.a;
                return (
                  <motion.button key={`${at}-${o}`} type="button" disabled={pick !== null} onClick={() => answer(i)}
                    animate={calm ? {} : wrong ? { x: [0, -7, 7, -4, 0] } : right && pick === i ? { scale: [1, 1.1, 1] } : {}} transition={{ duration: 0.35 }}
                    className={`h-11 rounded-lg border px-5 text-[15px] font-medium transition-colors not-disabled:hover:border-foreground ${right ? "border-mark shadow-[inset_0_0_0_1px_var(--mark)]" : ""} ${wrong ? "text-soft line-through decoration-mark decoration-2" : ""}`}>{o}</motion.button>
                );
              })}
            </div>
            <div aria-live="polite" className="mt-4 flex min-h-11 flex-wrap items-center gap-x-5 gap-y-2">
              {pick !== null && (
                <>
                  <p className="font-hand text-[19px] leading-snug text-mark">{pick === item.a ? "✓ Correct." : "✗ Not quite."} {item.why}</p>
                  <button type="button" onClick={() => go(at + 1)} className="h-11 text-[15px] font-medium text-pen underline">{at < quiz.length - 1 ? "Next question" : "See my marks"}</button>
                </>
              )}
            </div>
          </>
        )}
      </div>
      <div className="paper-grid grid place-items-center border-l max-sm:absolute max-sm:top-2 max-sm:right-3 max-sm:border-0 max-sm:bg-none">
        <svg viewBox="0 0 150 150" role="img" aria-label={`Score: ${score} out of ${quiz.length}`} className="size-[72px] sm:size-[150px]">
          <g filter="url(#rough)"><motion.path key={score} d="M112 30C88 10 42 14 24 50c-16 36 4 76 46 82 42 5 70-26 66-62-3-26-22-46-52-50" fill="none" stroke="var(--mark)" strokeWidth="3.5" strokeLinecap="round" initial={{ pathLength: calm ? 1 : 0 }} whileInView={{ pathLength: 1 }} viewport={{ once: true }} transition={{ duration: 0.7 }} /></g>
          <text x="77" y="91" textAnchor="middle" className="fill-mark font-hand text-[44px] font-bold">{score}/{quiz.length}</text>
        </svg>
      </div>
    </div>
  );
}
