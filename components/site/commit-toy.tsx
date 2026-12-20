"use client";
import { useEffect, useReducer, useRef, useState } from "react";
import { motion } from "motion/react";
import { useCalm } from "@/lib/store";

type Node = { id: number; lane: 0 | 1; parents: number[]; msg: string };
type State = { nodes: Node[]; lane: 0 | 1; tip: [number, number] };

const onMain = ["it works", "fix typo", "fix the fix", "tidy up", "remove console.log", "final", "final (really)"];
const onBranch = ["try an idea", "it broke", "why does it work?", "better now", "one more thing"];

const start: State = {
  nodes: [
    { id: 0, lane: 0, parents: [], msg: "first commit" },
    { id: 1, lane: 0, parents: [0], msg: "it works" },
    { id: 2, lane: 1, parents: [1], msg: "try an idea" },
    { id: 3, lane: 1, parents: [2], msg: "better now" },
  ],
  lane: 1, tip: [1, 3],
};

function reduce(s: State, action: "commit" | "branch" | "merge" | "reset"): State {
  if (action === "reset") return start;
  const id = s.nodes.length;
  if (action === "commit") {
    const pool = s.lane ? onBranch : onMain;
    const n: Node = { id, lane: s.lane, parents: [s.tip[s.lane]], msg: pool[id % pool.length] };
    return { ...s, nodes: [...s.nodes, n], tip: s.lane ? [s.tip[0], id] : [id, s.tip[1]] };
  }
  if (action === "branch") {
    if (s.lane) return s;
    return { lane: 1, tip: [s.tip[0], id], nodes: [...s.nodes, { id, lane: 1, parents: [s.tip[0]], msg: "new branch" }] };
  }
  if (!s.lane) return s;
  return { lane: 0, tip: [id, s.tip[1]], nodes: [...s.nodes, { id, lane: 0, parents: [s.tip[0], s.tip[1]], msg: "merged!" }] };
}

const STEP = 58, Y = [188, 104];

/** A tiny working CommitChain: commit, branch and merge, and watch the graph grow. */
export function CommitToy() {
  const calm = useCalm();
  const [s, act] = useReducer(reduce, start);
  const box = useRef<HTMLDivElement>(null);
  const [w, setW] = useState(440);
  useEffect(() => {
    const ro = new ResizeObserver(([e]) => setW(e.contentRect.width));
    if (box.current) ro.observe(box.current);
    return () => ro.disconnect();
  }, []);
  const at = (id: number) => ({ x: 44 + id * STEP, y: Y[s.nodes[id].lane] });
  const last = s.nodes[s.nodes.length - 1];
  const shift = Math.min(0, w - 96 - at(last.id).x);
  const draw = { initial: { pathLength: calm ? 1 : 0 }, animate: { pathLength: 1 }, transition: { duration: 0.45 } };

  return (
    <div className="relative h-[372px] overflow-hidden">
      <div ref={box} className="h-[270px]">
        <svg width="100%" height="270" role="img" aria-label={`Commit graph with ${s.nodes.length} commits. Latest: ${last.msg}`}>
          <motion.g animate={{ x: shift }} transition={calm ? { duration: 0 } : { type: "spring", stiffness: 120, damping: 20 }}>
            {s.nodes.flatMap((n) => n.parents.map((p) => {
              const a = at(p), b = at(n.id), mid = a.y === b.y ? 0 : 34;
              return <motion.path key={`${p}-${n.id}`} d={mid ? `M${a.x} ${a.y}C${a.x + mid} ${a.y} ${b.x - mid} ${b.y} ${b.x} ${b.y}` : `M${a.x} ${a.y}H${b.x}`} fill="none" stroke={n.lane || s.nodes[p].lane ? "var(--lane-2)" : "var(--pen)"} strokeWidth="3" {...draw} />;
            }))}
            {s.nodes.map((n) => (
              <motion.circle key={n.id} cx={at(n.id).x} cy={at(n.id).y} r="10" strokeWidth="3" stroke={n.lane ? "var(--lane-2)" : "var(--pen)"} fill={n.parents.length > 1 || n.id === last.id ? (n.lane ? "var(--lane-2)" : "var(--pen)") : "var(--page)"}
                initial={{ scale: calm ? 1 : 0 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 400, damping: 16, delay: calm ? 0 : 0.2 }} />
            ))}
            <motion.text key={last.id} x={at(last.id).x} y={at(last.id).y - 24} textAnchor="middle" className="fill-mark font-hand text-[19px]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: calm ? 0 : 0.3 }}>{last.msg}</motion.text>
          </motion.g>
          <text x="16" y={Y[0] + 36} className="fill-soft text-sm">main</text>
          <text x="16" y={Y[1] - 24} className="fill-soft text-sm">your idea</text>
        </svg>
      </div>
      <div className="absolute inset-x-0 bottom-6 flex justify-center gap-2">
        {([["commit", "Commit", false], ["branch", "Branch", s.lane === 1], ["merge", "Merge", s.lane === 0]] as const).map(([id, label, off]) => (
          <button key={id} type="button" disabled={off} onClick={() => act(id)} className="h-11 rounded-lg border bg-page px-4 text-[15px] font-medium transition-[transform,border-color,opacity] hover:-translate-y-0.5 hover:border-foreground active:translate-y-0 disabled:pointer-events-none disabled:opacity-35">{label}</button>
        ))}
        {s.nodes.length > 8 && <button type="button" onClick={() => act("reset")} className="h-11 px-2 text-sm text-soft underline">Reset</button>}
      </div>
    </div>
  );
}
