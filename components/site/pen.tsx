"use client";
import { Highlighter } from "@/components/ui/highlighter";
import { useCalm, usePlain } from "@/lib/store";

type Props = { children: React.ReactNode; action?: "underline" | "circle" | "highlight" | "box"; color?: string; note?: string; noteClass?: string };

/** Magic UI's Highlighter, plus an optional handwritten note in the margin. */
export function Pen({ children, action = "underline", color = "var(--pen)", note, noteClass = "" }: Props) {
  const plain = usePlain(), calm = useCalm();
  if (plain) return <>{children}</>;
  return (
    <span className="relative inline-block">
      <Highlighter action={action} color={color} strokeWidth={action === "highlight" ? 1 : 1.8} padding={action === "circle" ? 5 : 2} animationDuration={calm ? 1 : 900} isView>{children}</Highlighter>
      {note && <span aria-hidden className={`pointer-events-none absolute whitespace-nowrap font-hand text-pen ${noteClass}`}>{note}</span>}
    </span>
  );
}
