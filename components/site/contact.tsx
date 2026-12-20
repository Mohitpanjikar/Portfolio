"use client";
import Image from "next/image";
import { useRef, useState } from "react";
import { motion } from "motion/react";
import { EMAIL, links } from "@/lib/data";
import { GitHub, Instagram, LinkedIn, Telegram, Topmate, YouTube } from "./icons";
import { Question } from "./question";

const social = [
  { name: "LinkedIn", href: links.linkedin, Icon: LinkedIn },
  { name: "GitHub", href: links.github, Icon: GitHub },
  { name: "YouTube", href: links.youtube, Icon: YouTube },
  { name: "Instagram", href: links.instagram, Icon: Instagram },
  { name: "Telegram", href: links.telegram, Icon: Telegram },
  { name: "Topmate", href: links.topmate, Icon: Topmate },
];

export async function copyEmail() {
  try { await navigator.clipboard.writeText(EMAIL); return true; } catch { return false; }
}

export function Contact() {
  const desk = useRef<HTMLDivElement>(null);
  const [label, setLabel] = useState("Copy");
  const drag = { drag: true, dragConstraints: desk, dragElastic: 0.15, dragTransition: { bounceStiffness: 300, bounceDamping: 20 }, whileDrag: { scale: 1.06, zIndex: 5 }, whileHover: { scale: 1.02 } } as const;
  return (
    <section id="contact" className="pt-16 pb-12 sm:pt-24 plain:pt-10">
      <div ref={desk} className="mx-auto grid w-full max-w-[720px] gap-x-12 gap-y-14 px-5 md:mr-0 md:ml-[max(0px,calc(50%-360px))] md:w-auto md:max-w-[940px] md:grid-cols-[1fr_300px] plain:mx-auto plain:max-w-[720px] plain:grid-cols-1">
        <div>
          <Question plain="Contact">Any questions for me?</Question>
          <p className="max-w-[34em]">Email is best if you’re hiring or building something. For interview prep, book a slot on Topmate.</p>
          <p className="mt-7 flex flex-wrap items-center gap-x-4 gap-y-3">
            <a href={`mailto:${EMAIL}`} className="text-[clamp(20px,5.4vw,32px)] md:text-[26px] lg:text-[32px] leading-tight font-semibold tracking-[-0.03em] underline decoration-pen decoration-2 transition-colors hover:text-pen">{EMAIL}</a>
            <button type="button" onClick={async () => { setLabel((await copyEmail()) ? "Copied" : "Press ⌘C"); setTimeout(() => setLabel("Copy"), 1800); }} className="no-print h-11 rounded-lg border px-4 text-sm font-medium hover:border-foreground" aria-live="polite">{label}</button>
          </p>
          <ul className="mt-9 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-2 lg:grid-cols-3">
            {social.map(({ name, href, Icon }) => (
              <li key={name} className="border-t border-dashed">
                <a href={href} target="_blank" rel="noopener" className="flex h-14 items-center gap-3 text-[16px] font-medium no-underline transition-[color,translate] hover:translate-x-1 hover:text-pen"><Icon />{name}</a>
              </li>
            ))}
          </ul>
        </div>
        <div className="fun no-print relative mx-auto h-[690px] w-[290px]">
          <motion.figure {...drag} initial={{ rotate: 3 }} className="absolute top-2 left-5 w-[256px] cursor-grab touch-none bg-[#fdfdfb] p-3 pb-2.5 shadow-[0_0_0_1px_rgb(20_40_90/.1),0_18px_34px_-20px_rgb(20_40_90/.6)] active:cursor-grabbing">
            <span aria-hidden className="absolute -top-3.5 left-1/2 h-7 w-24 -translate-x-1/2 rotate-2 bg-note-p opacity-90" />
            <Image src="/mohit-cafe.jpg" alt="Mohit smiling, sitting at a café table in a striped polo shirt and round glasses" width={720} height={793} sizes="232px" draggable={false} className="pointer-events-none w-full" />
            <figcaption className="on-paper pt-2 text-center font-hand text-[18px] leading-tight">nice to meet you!</figcaption>
          </motion.figure>
          <motion.figure {...drag} initial={{ rotate: -4 }} className="absolute top-[322px] left-0 w-[226px] cursor-grab touch-none bg-[#fdfdfb] p-3 pb-2.5 shadow-[0_0_0_1px_rgb(20_40_90/.1),0_18px_34px_-20px_rgb(20_40_90/.6)] active:cursor-grabbing">
            <span aria-hidden className="absolute -top-3.5 left-1/2 h-7 w-24 -translate-x-1/2 -rotate-3 bg-note-b opacity-90" />
            <Image src="/mohit-coffee.jpg" alt="Mohit at a café table with a glass of coffee, looking to one side" width={460} height={460} draggable={false} className="pointer-events-none w-full" />
            <figcaption className="on-paper pt-2 text-center font-hand text-[18px] leading-tight">eat. sleep. code. repeat.</figcaption>
          </motion.figure>
          <motion.p {...drag} initial={{ rotate: 6 }} className="on-paper absolute right-0 bottom-0 grid size-[104px] cursor-grab touch-none place-items-center bg-note-y p-3 text-center font-hand text-[21px] leading-[1.15] shadow-[0_14px_24px_-16px_rgb(20_40_90/.7)] active:cursor-grabbing">move me around</motion.p>
        </div>
      </div>
      <footer className="col mt-16 flex flex-wrap justify-between gap-x-6 pb-28 text-sm text-soft plain:pb-8">
        <p>Mohit Panjikar, Pune</p>
        <p className="fun font-hand text-[18px] text-mark">thanks for reading to the last page</p>
      </footer>
    </section>
  );
}
