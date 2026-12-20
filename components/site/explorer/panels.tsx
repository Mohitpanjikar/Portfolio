import { Check, X } from "lucide-react";
import type { Simulation, Tone } from "@/lib/explorer/simulations";
import { kinds, layerById, linksOf, nodeById, type LinkKind } from "@/lib/explorer/system";
import { icons } from "./icons";

export const toneVar: Record<Tone, string> = { ok: "var(--layer-6)", again: "var(--link-async)", bad: "var(--mark)" };

/** A short sample of each kind of line, drawn the same way as in the scene. */
export function LinkSample({ kind }: { kind: LinkKind }) {
  const stroke = `var(${kinds[kind].color})`;
  return (
    <svg aria-hidden width="30" height="8" className="shrink-0">
      {kind === "db" ? <path d="M0 2.2H30M0 5.8H30" stroke={stroke} strokeWidth="1.6" /> : <path d="M1 4H29" stroke={stroke} strokeWidth="2.6" strokeLinecap={kind === "event" ? "round" : "butt"} strokeDasharray={kind === "async" ? "7 4" : kind === "event" ? "0.1 5.5" : undefined} />}
    </svg>
  );
}

const Close = ({ label, onClick }: { label: string; onClick: () => void }) => (
  <button type="button" aria-label={label} onClick={onClick} className="-mt-2 -mr-2 grid size-11 shrink-0 place-items-center rounded-lg text-soft hover:text-foreground"><X className="size-5" /></button>
);
const Fact = ({ title, children }: { title: string; children: React.ReactNode }) => <div><dt className="text-[13px] text-soft">{title}</dt><dd className="mt-0.5">{children}</dd></div>;

export function Details({ id, onPick, onClose }: { id: string; onPick: (id: string) => void; onClose: () => void }) {
  const node = nodeById[id], layer = layerById[node.layer], Icon = icons[node.icon];
  return (
    <div className="text-[15px] leading-snug">
      <div className="flex items-start gap-3">
        <span aria-hidden className="grid size-11 shrink-0 place-items-center rounded-xl text-white dark:text-[#14171f]" style={{ background: `var(${layer.color})` }}><Icon className="size-5.5" strokeWidth={1.9} /></span>
        <div className="flex-1"><h3 className="text-[18px] leading-tight font-semibold">{node.name}</h3><p className="mt-0.5 text-[14px] text-soft">{layer.name}</p></div>
        <Close label={`Close ${node.name}`} onClick={onClose} />
      </div>
      <p className="mt-3.5 text-[16px]">{node.what}</p>
      {node.mine && <p className="mt-3 flex gap-2 font-medium text-pen"><Check aria-hidden strokeWidth={3} className="mt-0.5 size-4 shrink-0" />{node.mine}</p>}
      <dl className="mt-4 space-y-3.5">
        <Fact title="Why it’s needed">{node.why}</Fact>
        <Fact title="For example">{node.example}</Fact>
        <Fact title="Talks to">
          <ul className="mt-1 space-y-0.5">
            {linksOf(id).map((l) => {
              const out = l.from === id, other = nodeById[out ? l.to : l.from];
              return (
                <li key={l.from + l.to}>
                  <button type="button" title={`${kinds[l.kind].name}: ${kinds[l.kind].hint}`} onClick={() => onPick(other.id)} className="group -mx-2 flex min-h-11 w-[calc(100%+1rem)] items-center gap-2.5 rounded-lg px-2 py-1.5 text-left hover:bg-muted">
                    <LinkSample kind={l.kind} />
                    <span><b className="font-medium group-hover:underline">{out ? "" : "from "}{other.name}</b> <span className="text-soft">{l.does}</span></span>
                  </button>
                </li>
              );
            })}
          </ul>
        </Fact>
        <Fact title="Common technology">{node.tech.join(", ")}</Fact>
      </dl>
    </div>
  );
}

export function Timeline({ sim, step, onStep, onClose, children }: { sim: Simulation; step: number; onStep: (n: number) => void; onClose: () => void; children: React.ReactNode }) {
  const now = sim.steps[step];
  return (
    <div className="text-[15px] leading-snug">
      <div className="flex items-start gap-3">
        <div className="flex-1"><h3 className="text-[18px] leading-tight font-semibold">{sim.name}</h3><p className={`mt-1 text-[14px] text-soft ${step ? "max-md:hidden" : ""}`}>{sim.intro}</p></div>
        <Close label="Close the simulation" onClick={onClose} />
      </div>
      <div className="mt-3 min-h-[148px]" aria-live="polite">
        <p className="flex items-center gap-2 text-[14px] font-medium"><span aria-hidden className="size-2.5 rounded-full" style={{ background: toneVar[now.tone ?? "ok"] }} />{now.status}<span className="ml-auto font-normal text-soft tabular-nums">{step + 1} of {sim.steps.length}</span></p>
        <p className="mt-2 text-[17px] font-semibold">{now.title}</p>
        <p className="mt-1">{now.text}</p>
      </div>
      {children}
      <ol className="mt-4 border-t pt-2 max-md:hidden">
        {sim.steps.map((s, i) => (
          <li key={s.title}>
            <button type="button" aria-current={i === step ? "step" : undefined} onClick={() => onStep(i)} className={`-mx-2 flex min-h-8 w-[calc(100%+1rem)] items-center gap-2.5 rounded-md px-2 py-1 text-left text-[14px] hover:bg-muted ${i === step ? "font-semibold" : "text-soft"}`}>
              <span aria-hidden className="grid size-4 shrink-0 place-items-center rounded-full border" style={i <= step ? { background: toneVar[s.tone ?? "ok"], borderColor: "transparent" } : undefined}>{i < step && <Check strokeWidth={4} className="size-2.5 text-background" />}</span>
              <span className="flex-1">{s.title}</span>{i <= step && <span className="font-normal text-soft">{s.status}</span>}
            </button>
          </li>
        ))}
      </ol>
    </div>
  );
}
