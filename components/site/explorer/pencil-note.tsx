"use client";
import { motion } from "motion/react";
import { links } from "@/lib/data";

/** Two loose passes over the same arrow, the way you'd draw it with a pencil. */
const strokes = [
  "M8 6C4 40 22 66 52 70C78 73 92 54 78 44C64 35 50 56 66 74C82 91 116 92 150 84",
  "M10 8C7 42 25 64 54 68C80 71 90 55 79 46",
  "M132 70C139 76 145 80 152 84C146 90 140 96 136 103",
  "M134 72C141 77 146 81 151 85",
];

/** A handwritten note that points at the diagram. `calm` shows it already drawn. */
export function PencilNote({ calm, className = "" }: { calm: boolean; className?: string }) {
  return (
    <div className={`font-hand text-[21px] leading-[1.3] text-foreground/80 ${className}`}>
      <p className="-rotate-2">
        I love fintech. This is how it works inside.{" "}
        <a href={links.linkedin} target="_blank" rel="noopener" className="pointer-events-auto font-bold whitespace-nowrap text-pen underline decoration-wavy decoration-1 underline-offset-4 hover:decoration-2">Let’s build yours.</a>
      </p>
      <svg aria-hidden viewBox="0 0 160 108" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" className="mt-1 w-[132px] max-[999px]:ml-[30%] max-[999px]:w-[100px] min-[1000px]:ml-[8%] min-[1000px]:-scale-x-100 min-[1000px]:max-[1279px]:ml-[58%] min-[1000px]:max-[1279px]:w-[76px]">
        {strokes.map((d, i) => (
          <motion.path key={d} d={d} strokeWidth={i % 2 ? 1.1 : 2} opacity={i % 2 ? 0.55 : 0.9}
            initial={calm ? false : { pathLength: 0 }} whileInView={{ pathLength: 1 }} viewport={{ once: true, amount: 0.6 }}
            transition={{ duration: i < 2 ? 1 : 0.25, delay: i < 2 ? 0.4 + i * 0.25 : 1.4, ease: "easeInOut" }} />
        ))}
      </svg>
    </div>
  );
}
