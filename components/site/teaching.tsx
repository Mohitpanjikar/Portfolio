"use client";
import { Download } from "lucide-react";
import { NumberTicker } from "@/components/ui/number-ticker";
import { channels, links, stats } from "@/lib/data";
import { useCalm, usePlain } from "@/lib/store";
import { Pen } from "./pen";
import { Rows } from "./projects";
import { Question } from "./question";
import { Quiz } from "./quiz";
import { Testimonials } from "./testimonials";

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
        {/* A sticky note that leads to the notes on Topmate */}
        <a href={links.topmate} target="_blank" rel="noopener" className="group relative mt-10 flex w-fit max-w-full -rotate-1 items-center gap-5 bg-note-y px-6 py-5 text-[#14171f] no-underline shadow-[0_16px_28px_-20px_rgb(20_40_90/.7)] transition-transform hover:-translate-y-0.5 hover:rotate-0 plain:mt-4 plain:rotate-0 plain:bg-transparent plain:p-0 plain:text-foreground plain:underline plain:shadow-none">
          <span aria-hidden className="fun absolute -top-3 left-8 h-6 w-20 -rotate-3 bg-note-p opacity-90" />
          <span className="leading-snug">
            <b className="block text-[19px] font-semibold">Download my notes for your next interview</b>
            <span className="text-[15px] opacity-75">Company-wise placement notes, on Topmate</span>
          </span>
          <Download aria-hidden className="fun size-6 shrink-0 transition-transform group-hover:translate-y-0.5" />
        </a>
      </div>
      <Testimonials />
      <div className="col">
        <Quiz />
      </div>
    </section>
  );
}
