"use client";
import { useRef, useState } from "react";
import { motion } from "motion/react";
import confetti from "canvas-confetti";
import { links } from "@/lib/data";
import { draw, ROUND, topics, type Question, type Topic } from "@/lib/quiz";
import { useCalm } from "@/lib/store";

const solid = "inline-flex h-11 items-center rounded-lg bg-foreground px-5 text-[15px] font-medium text-background transition-transform hover:-translate-y-0.5 active:translate-y-0";
const outline = "h-11 rounded-lg border px-5 text-[15px] font-medium hover:border-foreground";
const choices: { id: Topic | "mix"; name: string }[] = [...topics, { id: "mix", name: "A bit of everything" }];
const verdict = (score: number) => (score === ROUND ? "Full marks. You’re hired." : score >= 7 ? "Strong. You’d clear this round." : score >= 4 ? "Good start. Revise a little and come back." : "See me after class.");

/** The interviewer stops asking for a moment. Pick a subject, answer ten random questions, and get marked in red pen. */
export function Quiz() {
  const calm = useCalm();
  const [topic, setTopic] = useState<Topic | "mix">("dsa");
  const [round, setRound] = useState<Question[] | null>(null);
  const [picks, setPicks] = useState<number[]>([]);
  const [at, setAt] = useState(0);
  const seen = useRef(new Set<string>());
  const card = useRef<HTMLDivElement>(null), heading = useRef<HTMLParagraphElement>(null);

  const item = round?.[at], pick = picks[at], done = pick !== undefined, end = !!round && at >= ROUND;
  const score = round ? picks.filter((p, i) => p === round[i].answer).length : 0;
  const missed = end ? round.filter((q, i) => picks[i] !== q.answer) : [];
  const name = choices.find((c) => c.id === topic)!.name;

  const focus = () => requestAnimationFrame(() => {
    heading.current?.focus({ preventScroll: true });
    // Long questions can push the card's top off a phone screen.
    if (card.current && card.current.getBoundingClientRect().top < 0) card.current.scrollIntoView({ block: "start", behavior: calm ? "auto" : "smooth" });
  });
  const start = () => {
    const next = draw(topic, seen.current);
    next.forEach((q) => seen.current.add(q.id));
    setRound(next); setPicks([]); setAt(0); focus();
  };
  const next = () => {
    setAt(at + 1); focus();
    if (at + 1 === ROUND && score === ROUND && !calm) {
      const r = card.current?.getBoundingClientRect();
      if (r) [0.2, 0.5, 0.8].forEach((f, i) => setTimeout(() => confetti({ particleCount: 70, spread: 80, startVelocity: 38, shapes: ["square"], origin: { x: (r.left + r.width * f) / innerWidth, y: (r.top + r.height * 0.4) / innerHeight } }), i * 160));
    }
  };

  return (
    <div ref={card} className="fun no-print relative mt-16 grid scroll-mt-4 overflow-hidden rounded-2xl border bg-page sm:grid-cols-[minmax(0,1fr)_180px]">
      <div className="min-h-[340px] min-w-0 p-6 sm:p-8">
        <p className="font-serif text-[28px] leading-tight tracking-[-0.015em] italic max-sm:pr-24">My turn to ask.</p>
        {item && <p className="mt-2 text-[14px] text-soft max-sm:pr-24">{name}, question {at + 1} of {ROUND}</p>}
        <p ref={heading} tabIndex={-1} className={`mt-3 text-[19px] leading-snug font-semibold text-balance outline-none ${item ? "max-sm:mt-5" : "max-sm:mt-7"}`}>
          {item ? item.q : end ? verdict(score) : "What should I test you on?"}
        </p>

        {!round && (
          <>
            <div role="group" aria-label="Subject" className="mt-5 flex flex-wrap gap-2">
              {choices.map((c) => (
                <button key={c.id} type="button" aria-pressed={topic === c.id} onClick={() => setTopic(c.id)} className="h-11 rounded-lg border px-4 text-[15px] font-medium transition-colors hover:border-foreground aria-pressed:border-pen aria-pressed:text-pen aria-pressed:shadow-[inset_0_0_0_1px_var(--pen)]">{c.name}</button>
              ))}
            </div>
            <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2">
              <button type="button" onClick={start} className={solid}>Start</button>
              <p className="text-[15px] text-soft">{ROUND} random questions, and they’re not easy.</p>
            </div>
          </>
        )}

        {item && (
          <>
            {item.code && <pre tabIndex={0} aria-label="Code" className="mt-4 overflow-x-auto rounded-lg border bg-background p-3.5 font-mono text-[13.5px] leading-relaxed"><code>{item.code}</code></pre>}
            <div className="mt-5 grid gap-2.5 sm:grid-cols-2">
              {item.options.map((o, i) => {
                const right = done && i === item.answer, wrong = pick === i && i !== item.answer;
                return (
                  <motion.button key={`${item.id}-${o}`} type="button" disabled={done} onClick={() => setPicks([...picks, i])}
                    animate={calm ? {} : wrong ? { x: [0, -7, 7, -4, 0] } : right && pick === i ? { scale: [1, 1.04, 1] } : {}} transition={{ duration: 0.35 }}
                    className={`min-h-11 rounded-lg border px-4 py-2 text-left text-[15px] leading-snug font-medium transition-colors not-disabled:hover:border-foreground ${right ? "border-mark shadow-[inset_0_0_0_1px_var(--mark)]" : ""} ${wrong ? "text-soft line-through decoration-mark decoration-2" : ""}`}>{o}</motion.button>
                );
              })}
            </div>
            <div aria-live="polite" className="mt-4 min-h-[104px]">
              {done && (
                <>
                  <p className="font-hand text-[19px] leading-snug text-mark">{pick === item.answer ? "✓ Correct." : "✗ Not quite."} {item.why}</p>
                  <button type="button" onClick={next} className={`mt-3 ${solid}`}>{at < ROUND - 1 ? "Next question" : "See my marks"}</button>
                </>
              )}
            </div>
            <button type="button" onClick={() => { setRound(null); focus(); }} className="-mb-3 h-11 text-[14px] text-soft underline hover:text-foreground">Change subject</button>
          </>
        )}

        {end && (
          <>
            <p className="mt-2 text-[15px] text-soft">{score} out of {ROUND} in {name}.</p>
            <div className="mt-5 flex flex-wrap gap-2.5">
              <button type="button" onClick={start} className={solid}>Ask me {ROUND} more</button>
              <button type="button" onClick={() => { setRound(null); focus(); }} className={outline}>Change subject</button>
              <a href={links.topmate} target="_blank" rel="noopener" className={`inline-flex items-center ${outline}`}>Practise with me</a>
            </div>
            {missed.length > 0 && (
              <details className="unfold group mt-5">
                <summary className="inline-flex min-h-11 cursor-pointer list-none items-center gap-2 text-[15px] font-medium text-pen [&::-webkit-details-marker]:hidden">What you missed <span aria-hidden className="text-lg leading-none transition-transform group-open:rotate-45">+</span></summary>
                <ol className="space-y-4 pb-2 text-[15px] leading-snug">
                  {missed.map((q) => (
                    <li key={q.id}>
                      <p className="font-medium">{q.q}</p>
                      {q.code && <pre className="mt-1.5 overflow-x-auto rounded-lg border bg-background p-3 font-mono text-[12.5px] leading-relaxed"><code>{q.code}</code></pre>}
                      <p className="mt-1"><b className="font-semibold text-mark">{q.options[q.answer]}</b> <span className="text-soft">{q.why}</span></p>
                    </li>
                  ))}
                </ol>
              </details>
            )}
          </>
        )}
      </div>
      <div className="paper-grid grid place-items-center border-l max-sm:absolute max-sm:top-2 max-sm:right-3 max-sm:border-0 max-sm:bg-none">
        <svg viewBox="0 0 150 150" role="img" aria-label={`Score: ${score} out of ${ROUND}`} className="size-[72px] sm:size-[140px]">
          <g filter="url(#rough)"><motion.path key={score} d="M112 30C88 10 42 14 24 50c-16 36 4 76 46 82 42 5 70-26 66-62-3-26-22-46-52-50" fill="none" stroke="var(--mark)" strokeWidth="3.5" strokeLinecap="round" initial={{ pathLength: calm ? 1 : 0 }} whileInView={{ pathLength: 1 }} viewport={{ once: true }} transition={{ duration: 0.7 }} /></g>
          <text x="77" y="90" textAnchor="middle" className="fill-mark font-hand text-[35px] font-bold">{score}<tspan dx="5">/</tspan><tspan dx="7">{ROUND}</tspan></text>
        </svg>
      </div>
    </div>
  );
}
