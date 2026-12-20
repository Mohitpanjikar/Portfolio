"use client";
import { useState } from "react";
import { AnimatePresence, motion, Reorder } from "motion/react";
import { GripVertical, Plus, X } from "lucide-react";

const extras = ["Resume", "Blog", "Discord", "Buy me a chai"];

/** A tiny working LinkFolio: name your page, add links, drag them into order. */
export function LinkFolioToy() {
  const [name, setName] = useState("yourname");
  const [items, setItems] = useState(["GitHub", "YouTube", "Portfolio"]);
  const next = extras.find((e) => !items.includes(e));
  return (
    <div className="relative grid h-[372px] place-items-center overflow-hidden">
      <div className="w-[250px] rounded-[26px] border-2 border-foreground/85 bg-page px-4 pt-5 pb-4 shadow-[0_18px_40px_-26px_rgb(20_40_90/.6)]">
        <div className="mx-auto grid size-14 place-items-center rounded-full bg-pen text-2xl font-semibold text-background">
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span key={name[0] ?? "?"} initial={{ y: 14, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -14, opacity: 0 }}>{(name[0] ?? "?").toUpperCase()}</motion.span>
          </AnimatePresence>
        </div>
        <label className="mt-2 flex justify-center text-base font-semibold">
          <span className="sr-only">Page name</span>@
          <input value={name} maxLength={14} spellCheck={false} autoComplete="off" onChange={(e) => setName(e.target.value.replace(/[^\w.]/g, "").toLowerCase())} className="min-w-10 [field-sizing:content] border-b border-dashed border-soft bg-transparent outline-none focus:border-pen" />
        </label>
        <Reorder.Group axis="y" values={items} onReorder={setItems} className="mt-3.5 space-y-2">
          <AnimatePresence initial={false}>
            {items.map((it) => (
              <Reorder.Item key={it} value={it} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }}
                whileDrag={{ scale: 1.05, rotate: -1.5, boxShadow: "0 12px 24px -12px rgb(20 40 90 / .5)" }}
                className="flex h-10 cursor-grab items-center gap-1.5 rounded-lg bg-note-b pl-2 text-[15px] font-medium text-[#14171f] select-none active:cursor-grabbing">
                <GripVertical className="size-4 opacity-40" /><span className="flex-1 truncate">{it}</span>
                <button type="button" aria-label={`Remove ${it}`} onClick={() => setItems(items.filter((x) => x !== it))} className="grid size-10 place-items-center opacity-40 hover:opacity-100"><X className="size-3.5" /></button>
              </Reorder.Item>
            ))}
          </AnimatePresence>
        </Reorder.Group>
        {items.length < 4 && next && (
          <button type="button" onClick={() => setItems([...items, next])} className="mt-2 flex h-10 w-full items-center justify-center gap-1.5 rounded-lg border border-dashed border-soft/60 text-sm text-soft hover:border-foreground hover:text-foreground"><Plus className="size-4" />Add a link</button>
        )}
      </div>
      <span aria-hidden className="absolute top-9 left-4 -rotate-6 font-hand text-[17px] leading-5 text-mark max-lg:hidden">type your<br />name, drag<br />the links ↘</span>
    </div>
  );
}
