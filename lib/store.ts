"use client";
import { useSyncExternalStore } from "react";

/* Theme and plain mode live as classes on <html>, so they apply before React loads. */
function watchClass(cb: () => void) {
  const m = new MutationObserver(cb);
  m.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  return () => m.disconnect();
}
const useHtmlClass = (name: string) =>
  useSyncExternalStore(watchClass, () => document.documentElement.classList.contains(name), () => false);

export const useDark = () => useHtmlClass("dark");
export const usePlain = () => useHtmlClass("plain");

export function setPlain(on: boolean) {
  document.documentElement.classList.toggle("plain", on);
  try { localStorage.setItem("plain", on ? "1" : "0"); } catch {}
}

const calmQuery = "(prefers-reduced-motion: reduce)";
export const useCalm = () =>
  useSyncExternalStore(
    (cb) => { const m = matchMedia(calmQuery); m.addEventListener("change", cb); return () => m.removeEventListener("change", cb); },
    () => matchMedia(calmQuery).matches,
    () => false,
  );

/* A switch shared by the dock, the command menu and the drawing layer. */
function createSwitch() {
  let on = false;
  const subs = new Set<() => void>();
  return {
    set(v: boolean) { on = v; subs.forEach((f) => f()); },
    toggle() { this.set(!on); },
    use: () => useSyncExternalStore((cb) => { subs.add(cb); return () => { subs.delete(cb); }; }, () => on, () => false),
  };
}
export const scribble = createSwitch();
export const menu = createSwitch();
