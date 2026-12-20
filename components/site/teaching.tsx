"use client";
import { NumberTicker } from "@/components/ui/number-ticker";
import { channels, links, stats } from "@/lib/data";
import { useCalm, usePlain } from "@/lib/store";
import { Pen } from "./pen";
import { Rows } from "./projects";
import { Question } from "./question";
import { Quiz } from "./quiz";

const group = new Intl.NumberFormat("en-US");

export function Teaching() {
  const still = [useCalm(), usePlain()].some(Boolean);
  return (
    <section id="teaching" className="py-16 sm:py-24 plain:py-10">
      <div className="col">
        <Question plain="Teaching and mentoring">What do you do outside work?</Question>
        <p className="relative max-w-[38em]">
          I help students from tier 2 and tier 3 colleges crack placements. I’ve sat these interviews myself, at Juspay, Bentley, rtCamp, Capgemini and Cognizant, so I share <Pen action="highlight" color="var(--hi)">what actually gets asked</Pen>.
        </p>
        <dl className="my-10 grid grid-cols-2 gap-4">
          {stats.map((s) => (
            <div key={s.label} className="flex flex-col-reverse justify-end">
              <dt className="text-[15px] leading-snug text-soft">{s.label}</dt>
              <dd className="text-[clamp(27px,6.5vw,52px)] leading-[1.1] font-semibold tracking-[-0.04em]">
                <span className="sr-only">{group.format(s.value)}+</span>
                <span aria-hidden>{still ? group.format(s.value) : <NumberTicker value={s.value} startValue={s.value - 400} className="normal-nums tracking-[-0.04em] text-foreground dark:text-foreground" />}+</span>
              </dd>
            </div>
          ))}
        </dl>
        <Rows items={channels} />
        <figure className="mt-12">
          <blockquote className="max-w-[24em] font-serif text-[26px] leading-[1.25] tracking-[-0.01em] text-balance italic">“Great content really helped during my interview which eventually got me placed.”</blockquote>
          <figcaption className="mt-3 text-sm text-soft">Topmate review, November 2025. <a href={links.topmate} target="_blank" rel="noopener" className="underline hover:text-foreground">Read the rest</a></figcaption>
        </figure>
        <Quiz />
      </div>
    </section>
  );
}
