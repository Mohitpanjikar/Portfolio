"use client";
import { useState } from "react";
import { Pause, Play } from "lucide-react";
import { recommendation, testimonials, type Testimonial } from "@/lib/data";

function Person({ by }: { by: Testimonial }) {
  return (
    <figcaption className="mt-auto pt-4 text-[14px] leading-snug">
      <b className="font-semibold">{by.name}</b>
      <span className="block text-soft">{by.role}{by.href && <> · <a href={by.href} target="_blank" rel="noopener" className="underline hover:text-foreground">Read the rest</a></>}</span>
    </figcaption>
  );
}

/** A letter of recommendation, then a row of student comments that drifts left to right. */
export function Testimonials() {
  const [paused, setPaused] = useState(false);
  const Icon = paused ? Play : Pause;
  return (
    <div className="mt-16 plain:mt-8">
      <div className="col">
        <div className="flex items-center justify-between">
          <h3 className="text-[21px] font-semibold tracking-[-0.01em]">Testimonials</h3>
          <button type="button" onClick={() => setPaused(!paused)} aria-label={`${paused ? "Play" : "Pause"} the moving testimonials`} className="fun no-print grid size-11 place-items-center rounded-lg text-soft hover:text-foreground motion-reduce:hidden"><Icon aria-hidden className="size-4" /></button>
        </div>
        <figure className="mt-4">
          <blockquote className="max-w-[27em] font-serif text-[26px] leading-[1.25] tracking-[-0.01em] text-balance italic">“{recommendation.quote}”</blockquote>
          <Person by={recommendation} />
        </figure>
      </div>
      <div className="fun drift drift-quotes mx-auto mt-8 max-w-[1400px]" data-paused={paused || undefined} data-reverse>
        <div className="drift-track">
          {[false, true].map((copy) => (
            <ul key={String(copy)} aria-label={copy ? undefined : "What students say"} aria-hidden={copy || undefined} inert={copy}>
              {testimonials.map((t) => (
                <li key={t.name} className="flex w-[312px] shrink-0 pr-4 sm:w-[356px]">
                  <figure className="flex w-full flex-col rounded-2xl border bg-page p-5">
                    <blockquote className="text-[16px] leading-normal">“{t.quote}”</blockquote>
                    <Person by={t} />
                  </figure>
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>
      <ul className="dull col mt-5 space-y-3">
        {testimonials.map((t) => <li key={t.name}>“{t.quote}” <span className="text-soft">{t.name}, {t.role}</span></li>)}
      </ul>
    </div>
  );
}
