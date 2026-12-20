"use client";
import { motion } from "motion/react";

/** The interviewer's voice. Words darken one after another as the question comes into view. */
export function Question({ children, plain, as: Tag = "h2" }: { children: string; plain: string; as?: "h2" | "p" }) {
  return (
    <Tag className="mb-7 scroll-mt-10 plain:mb-5">
      <span className="fun block text-balance font-serif text-[clamp(32px,5vw,46px)] leading-[1.08] tracking-[-0.02em] italic">
        {children.split(" ").map((w, i) => (
          <motion.span key={i} className="inline-block" initial={{ opacity: 0.25 }} whileInView={{ opacity: 1 }} viewport={{ once: true, margin: "-12%" }} transition={{ delay: i * 0.09, duration: 0.45 }}>
            {w}&nbsp;
          </motion.span>
        ))}
      </span>
      <span className="dull block text-2xl font-bold tracking-tight">{plain}</span>
    </Tag>
  );
}
