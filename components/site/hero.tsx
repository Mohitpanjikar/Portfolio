"use client";
import Image from "next/image";
import { useEffect, useState } from "react";
import { EMAIL, links } from "@/lib/data";
import { setPlain, usePlain } from "@/lib/store";
import { Explorer } from "./explorer";
import { Pen } from "./pen";
import { ThemeButton } from "./site-dock";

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
  const plain = usePlain();
  return (
    <section id="top" aria-label="Introduction" className="relative overflow-clip">
      <div className="col relative z-10 pt-7 sm:pt-8">
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-3 sm:gap-x-3.5">
          <Image src="/mohit.jpg" alt="Me, Mohit Panjikar, smiling in glasses and a white shirt" width={52} height={52} priority className="size-13 rounded-full object-cover object-[50%_20%]" />
          <div className="leading-snug">
            <h1 className="text-[17px] font-semibold">Mohit Panjikar</h1>
            <p className="text-[15px] text-soft">Software Developer <span className="whitespace-nowrap max-sm:block"><span className="max-sm:hidden">· </span><Clock /></span></p>
          </div>
          <PlainSwitch />
        </div>

        <div className="mt-9">
          <p className="fun mb-3 font-serif text-[clamp(30px,5vw,44px)] leading-[1.08] tracking-[-0.02em] italic">So, tell me about yourself.</p>
          <p className="relative max-w-[40em] text-[17.5px] sm:text-[18.5px]">
            I build software, and I teach people how it works. At <span className="mx-1.5"><Pen action="circle">Winjit Technologies</Pen></span> I’ve worked on City Union Bank’s admin portal, from the React screens through the REST APIs to the Oracle database. I want to keep building in fintech.
          </p>
          <p className="relative mt-4 max-w-[40em] text-[17.5px] text-soft sm:text-[18.5px]">
            Before that I taught data structures and algorithms at D Y Patil International University, where I mentored <span className="text-foreground"><Pen>1000+ students</Pen></span>. I still help people get through placements, on YouTube, Telegram and Topmate.
          </p>
          <p className="no-print mt-5 flex flex-wrap gap-2.5">
            <a href={links.linkedin} target="_blank" rel="noopener" className="inline-flex h-11 items-center rounded-lg bg-foreground px-5 text-[15px] font-medium text-background transition-transform hover:-translate-y-0.5 active:translate-y-0">Connect with me</a>
            <a href={`mailto:${EMAIL}`} className="inline-flex h-11 items-center rounded-lg border bg-background px-5 text-[15px] font-medium transition-[transform,border-color] hover:-translate-y-0.5 hover:border-foreground active:translate-y-0">Send an email</a>
          </p>
        </div>
      </div>

      {!plain && <Explorer />}
    </section>
  );
}
