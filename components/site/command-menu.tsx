"use client";
import { useEffect } from "react";
import { ArrowUpRight, Copy, FileText, Hash, Moon, PenLine, Sun } from "lucide-react";
import { Command, CommandDialog, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { links, moreProjects, projects } from "@/lib/data";
import { menu, scribble, setPlain, useDark, usePlain } from "@/lib/store";
import { copyEmail } from "./contact";

const sections = [["Work", "#work"], ["Expertise", "#expertise"], ["Projects", "#projects"], ["Teaching", "#teaching"], ["Skills", "#skills"], ["Contact", "#contact"]];
const out = [
  ["Book a call on Topmate", links.topmate], ["Download my interview notes", links.topmate], ["LinkedIn", links.linkedin], ["GitHub", links.github], ["YouTube", links.youtube], ["Instagram", links.instagram], ["Telegram", links.telegram],
  ["CommitChain", projects.commitchain.code], ["LinkFolio", projects.linkfolio.live], ...moreProjects.map((p) => [p.name, p.href]),
];

export function CommandMenu() {
  const open = menu.use(), dark = useDark(), plain = usePlain();
  useEffect(() => {
    const key = (e: KeyboardEvent) => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); menu.toggle(); } };
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  }, []);
  // Let the dialog close first, so focus and scroll position are free again.
  const run = (f: () => void) => () => { menu.set(false); setTimeout(f, 80); };
  const setDark = (on: boolean) => { document.documentElement.classList.toggle("dark", on); try { localStorage.setItem("theme", on ? "dark" : "light"); } catch {} };
  return (
    <CommandDialog open={open} onOpenChange={(v) => menu.set(v)} title="Command menu" description="Jump to a section or run an action">
      <Command>
        <CommandInput placeholder="Where to?" />
        <CommandList data-lenis-prevent>
          <CommandEmpty>Nothing here by that name.</CommandEmpty>
          <CommandGroup heading="Go to">
            {sections.map(([n, h]) => <CommandItem key={h} onSelect={run(() => document.querySelector(h)?.scrollIntoView({ behavior: "smooth" }))}><Hash />{n}</CommandItem>)}
          </CommandGroup>
          <CommandGroup heading="Do">
            <CommandItem onSelect={run(() => { void copyEmail(); })}><Copy />Copy email address</CommandItem>
            <CommandItem onSelect={run(() => setDark(!dark))}>{dark ? <Sun /> : <Moon />}{dark ? "Switch to light mode" : "Switch to dark mode"}</CommandItem>
            <CommandItem onSelect={run(() => setPlain(!plain))}><FileText />{plain ? "Leave plain mode" : "Plain mode, just the CV"}</CommandItem>
            {!plain && <CommandItem onSelect={run(() => scribble.set(true))}><PenLine />Draw on this page</CommandItem>}
          </CommandGroup>
          <CommandGroup heading="Open">
            {out.map(([n, h]) => <CommandItem key={n} onSelect={run(() => { window.open(h, "_blank", "noopener"); })}><ArrowUpRight />{n}</CommandItem>)}
          </CommandGroup>
        </CommandList>
      </Command>
    </CommandDialog>
  );
}
