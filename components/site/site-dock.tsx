"use client";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUp, Briefcase, GraduationCap, Hammer, Layers, Mail, PenLine, Search } from "lucide-react";
import { AnimatedThemeToggler } from "@/components/ui/animated-theme-toggler";
import { Dock, DockIcon } from "@/components/ui/dock";
import { menu, scribble, useCalm } from "@/lib/store";

export const ThemeButton = ({ className }: { className?: string }) => (
  <AnimatedThemeToggler className={className} duration={650} title="Light or dark mode" />
);

const places = [
  { href: "#top", label: "Back to top", Icon: ArrowUp, phone: true },
  { href: "#work", label: "Work", Icon: Briefcase },
  { href: "#projects", label: "Projects", Icon: Hammer, phone: true },
  { href: "#teaching", label: "Teaching", Icon: GraduationCap },
  { href: "#skills", label: "Skills", Icon: Layers },
  { href: "#contact", label: "Contact", Icon: Mail, phone: true },
];

const Tip = ({ children }: { children: string }) => (
  <span aria-hidden className="pointer-events-none absolute -top-10 left-1/2 -translate-x-1/2 rounded-md bg-foreground px-2 py-1 text-[13px] leading-tight font-medium whitespace-nowrap text-background opacity-0 transition-opacity group-hover/d:opacity-100 group-has-focus-visible/d:opacity-100 max-sm:hidden">{children}</span>
);
const item = "grid size-full place-items-center rounded-full [&_svg]:size-5";
const icon = "group/d relative bg-muted text-foreground p-0! [&>div]:size-full hover:bg-foreground hover:text-background transition-colors";

/** Slides in once the visitor leaves the first screen, and steps aside while they draw. */
export function SiteDock() {
  const calm = useCalm(), drawing = scribble.use();
  const [past, setPast] = useState(false);
  useEffect(() => {
    const f = () => setPast(scrollY > innerHeight * 0.45);
    f();
    addEventListener("scroll", f, { passive: true });
    return () => removeEventListener("scroll", f);
  }, []);
  return (
    <AnimatePresence>
      {past && !drawing && (
        <motion.nav aria-label="Page tools" initial={{ y: 100 }} animate={{ y: 0 }} exit={{ y: 100 }} transition={{ type: "spring", stiffness: 260, damping: 28 }}
          className="no-print pointer-events-none fixed inset-x-0 bottom-[max(14px,env(safe-area-inset-bottom))] z-40">
          <Dock iconSize={44} iconMagnification={64} iconDistance={120} disableMagnification={calm} direction="bottom"
            className="pointer-events-auto mt-0 h-auto gap-1.5 rounded-[22px] border bg-page/85 p-1.5 shadow-[0_14px_40px_-16px_rgb(10_20_50/.5)]">
            {places.map(({ href, label, Icon, phone }) => (
              <DockIcon key={href} className={`${icon} ${phone ? "" : "max-sm:hidden"}`}><a href={href} aria-label={label} className={item}><Icon /></a><Tip>{label}</Tip></DockIcon>
            ))}
            <span className="mx-0.5 h-7 w-px self-center bg-rule" />
            <DockIcon className={`fun ${icon}`}><button type="button" aria-label="Draw on this page" onClick={() => scribble.set(true)} className={item}><PenLine /></button><Tip>Draw on this page</Tip></DockIcon>
            <DockIcon className={icon}><ThemeButton className={item} /><Tip>Light or dark mode</Tip></DockIcon>
            <DockIcon className={icon}><button type="button" aria-label="Open command menu" onClick={() => menu.set(true)} className={item}><Search /></button><Tip>Search (⌘K)</Tip></DockIcon>
          </Dock>
        </motion.nav>
      )}
    </AnimatePresence>
  );
}
