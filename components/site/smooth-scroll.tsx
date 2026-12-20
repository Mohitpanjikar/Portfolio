"use client";
import Lenis from "lenis";
import { useEffect } from "react";
import { useCalm } from "@/lib/store";

export function SmoothScroll() {
  const calm = useCalm();
  useEffect(() => {
    if (calm) return;
    const lenis = new Lenis({ autoRaf: true, anchors: true, lerp: 0.12 });
    return () => lenis.destroy();
  }, [calm]);
  return null;
}
