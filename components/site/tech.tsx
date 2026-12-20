"use client";
import { useState } from "react";
import Image from "next/image";
import { Bot, Boxes, Braces, BrainCircuit, Cpu, FileSearch, Globe, ListTree, MessageSquareText, Network, Pause, Play, Smartphone, SquareTerminal, Waypoints, Webhook, WandSparkles } from "lucide-react";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import type { Glyph, Logo, Tool } from "@/lib/data";

const glyphs: Record<Glyph, typeof Bot> = { api: Braces, llm: BrainCircuit, prompt: MessageSquareText, agent: Bot, terminal: SquareTerminal, web: Globe, android: Smartphone, dsa: ListTree, os: Cpu, network: Network, oop: Boxes, rag: FileSearch, hooks: Webhook, subagents: Waypoints, skills: WandSparkles };

/** Ideas such as LLMs have no brand, so they get a solid app-style icon of their own. */
const tiles: Partial<Record<Glyph, string>> = { llm: "#6d4aff", prompt: "#0c8f7d", agent: "#2443d6", api: "#2443d6", dsa: "#b4431f", os: "#475067", network: "#0c7a93", oop: "#a62c6b", rag: "#0c7a93", hooks: "#b4431f", subagents: "#a62c6b", skills: "#475067" };

/** An official logo, or a plain symbol for things that don't have one. The name is always in text beside it. */
export function Mark({ logo, icon, size = 32, eager }: { logo?: string; icon?: Glyph; size?: number; eager?: boolean }) {
  if (logo) return <Image src={logo} alt="" width={size} height={size} unoptimized loading={eager ? "eager" : undefined} draggable={false} className="object-contain" style={{ width: "auto", height: size, maxWidth: size * 1.5 }} />;
  const G = glyphs[icon ?? "terminal"], tile = icon && tiles[icon];
  if (tile) return <span aria-hidden className="grid place-items-center text-white" style={{ width: size * 1.12, height: size * 1.12, borderRadius: size * 0.3, background: tile }}><G strokeWidth={2} style={{ width: size * 0.68, height: size * 0.68 }} /></span>;
  return <G aria-hidden strokeWidth={1.6} className="text-pen" style={{ width: size * 0.82, height: size * 0.82 }} />;
}

/** Company logos are drawn for white paper, so they stay on white in both themes. `plate` is for a logo that only exists in white. */
export function Plate({ logo, icon }: { logo?: Logo; icon?: Glyph }) {
  return (
    <span aria-hidden className={`fun grid h-14 w-[104px] shrink-0 place-items-center rounded-lg border ${logo ? "bg-white" : ""}`} style={{ background: logo?.plate }}>
      {logo ? <Image src={logo.src} alt="" width={logo.w} height={logo.h} unoptimized className="h-10 w-[80px] object-contain" /> : <Mark icon={icon} size={30} />}
    </span>
  );
}

function Hint({ tool, className, children }: { tool: Tool; className: string; children: React.ReactNode }) {
  return (
    <Tooltip>
      <TooltipTrigger render={<li className={className} />}>{children}</TooltipTrigger>
      <TooltipContent className="text-[13px]"><b className="font-semibold">{tool.name}</b> {tool.hint}</TooltipContent>
    </Tooltip>
  );
}

/** A logo with its name underneath. */
function Cell({ tool: t, className = "", eager }: { tool: Tool; className?: string; eager?: boolean }) {
  return (
    <Hint tool={t} className={`group/t flex flex-col items-center gap-2 py-1 text-center ${className}`}>
      <span className={`grid h-10 place-items-center transition-transform duration-200 group-hover/t:-translate-y-1 group-hover/t:-rotate-3 group-hover/t:scale-110 ${t.dark ? "dark:rounded-lg dark:bg-[#f2f3f5] dark:px-2" : ""}`}><Mark logo={t.logo} icon={t.icon} size={t.dark ? 30 : 34} eager={eager} /></span>
      <span className="text-[14px] leading-[1.2] text-soft transition-colors group-hover/t:text-foreground">{t.name}</span>
    </Hint>
  );
}

/** A row of logos that drifts right to left, or left to right with `reverse`. The second copy makes the loop seamless and is hidden from screen readers. */
export function MovingTools({ title, items, reverse }: { title: string; items: Tool[]; reverse?: boolean }) {
  const [paused, setPaused] = useState(false);
  const Icon = paused ? Play : Pause;
  return (
    <div>
      <div className="mb-4 flex items-center justify-between plain:mb-1">
        <h4 className="text-[17px] font-semibold">{title}</h4>
        <button type="button" onClick={() => setPaused(!paused)} aria-label={`${paused ? "Play" : "Pause"} the moving logos: ${title}`} className="fun no-print -my-2 grid size-11 place-items-center rounded-lg text-soft hover:text-foreground motion-reduce:hidden"><Icon aria-hidden className="size-4" /></button>
      </div>
      <TooltipProvider delay={120}>
        <div className="fun drift" data-paused={paused || undefined} data-reverse={reverse || undefined}>
          <div className="drift-track">
            {[false, true].map((copy) => (
              <ul key={String(copy)} aria-label={copy ? undefined : title} aria-hidden={copy || undefined}>
                {items.map((t) => <Cell key={t.name} tool={t} className="w-[116px] shrink-0" eager />)}
              </ul>
            ))}
          </div>
        </div>
      </TooltipProvider>
      <p className="dull text-soft">{items.map((t) => t.name).join(", ")}</p>
    </div>
  );
}

/** `grid` lays logos straight on the page, `badges` is a compact row. Plain mode gets a comma-separated line. */
export function Tools({ items, as = "grid", label }: { items: Tool[]; as?: "grid" | "badges"; label?: string }) {
  return (
    <>
      <TooltipProvider delay={120}>
        {as === "grid" ? (
          <ul aria-label={label} className="fun grid grid-cols-[repeat(auto-fill,minmax(100px,1fr))] gap-x-2 gap-y-4">
            {items.map((t) => (
              <Cell key={t.name} tool={t} />
            ))}
          </ul>
        ) : (
          <ul aria-label={label} className="fun flex flex-wrap gap-x-5 gap-y-2">
            {items.map((t) => (
              <Hint key={t.name} tool={t} className="flex items-center gap-2 text-[15px] text-soft transition-colors hover:text-foreground">
                <Mark logo={t.logo} icon={t.icon} size={18} />{t.name}
              </Hint>
            ))}
          </ul>
        )}
      </TooltipProvider>
      <p className="dull text-soft">{items.map((t) => t.name).join(", ")}</p>
    </>
  );
}
