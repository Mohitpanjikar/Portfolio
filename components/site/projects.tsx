import { ArrowUpRight } from "lucide-react";
import { moreProjects, projects } from "@/lib/data";
import { CommitToy } from "./commit-toy";
import { LinkFolioToy } from "./linkfolio-toy";
import { Question } from "./question";

function Card({ toy, tape, name, text, stack, children }: { toy: React.ReactNode; tape: string; name: string; text: string; stack: string; children: React.ReactNode }) {
  return (
    <article className="relative flex flex-col rounded-sm border bg-page shadow-[0_24px_50px_-36px_rgb(20_40_90/.55)] plain:shadow-none">
      <span aria-hidden className="fun absolute -top-3.5 left-1/2 z-10 h-7 w-28 -translate-x-1/2 opacity-90" style={{ background: tape, rotate: "-2deg" }} />
      <div className="fun no-print paper-grid border-b">{toy}</div>
      <div className="flex flex-1 flex-col p-6">
        <h3 className="text-xl font-semibold tracking-tight">{name}</h3>
        <p className="mt-1.5 text-[16px]">{text}</p>
        <p className="mt-3 text-sm text-soft">{stack}</p>
        <p className="mt-auto flex gap-5 pt-3 text-[15px] font-medium [&_a]:inline-flex [&_a]:min-h-11 [&_a]:items-center [&_a]:text-pen [&_a]:underline">{children}</p>
      </div>
    </article>
  );
}

export function Rows({ items }: { items: { name: string; text: string; href: string }[] }) {
  return (
    <ul>
      {items.map((p) => (
        <li key={p.name} className="border-t border-dashed first:border-0">
          <a href={p.href} target="_blank" rel="noopener" className="group grid grid-cols-[1fr_1.25rem] items-center gap-x-5 py-3.5 no-underline sm:grid-cols-[11rem_1fr_1.25rem]">
            <b className="font-semibold transition-[color,translate] group-hover:translate-x-1 group-hover:text-pen">{p.name}</b>
            <span className="text-[16px] text-soft max-sm:row-start-2">{p.text}</span>
            <ArrowUpRight aria-hidden className="size-5 text-soft transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-pen max-sm:col-start-2 max-sm:row-span-2 max-sm:row-start-1" />
          </a>
        </li>
      ))}
    </ul>
  );
}

export function Projects() {
  const { linkfolio: l, commitchain: c } = projects;
  return (
    <section id="projects" className="py-16 sm:py-24 plain:py-10">
      <div className="col"><Question plain="Projects">What have you built?</Question></div>
      <div className="mx-auto mt-10 grid w-full max-w-[1040px] gap-10 px-5 md:grid-cols-2 md:gap-7 plain:mt-0 plain:max-w-[720px]">
        <Card toy={<LinkFolioToy />} tape="var(--hi)" name={l.name} text={l.text} stack={l.stack}>
          <a href={l.live} target="_blank" rel="noopener">Open the real app</a><a href={l.code} target="_blank" rel="noopener">Code</a>
        </Card>
        <Card toy={<CommitToy />} tape="var(--note-p)" name={c.name} text={c.text} stack={c.stack}>
          <a href={c.code} target="_blank" rel="noopener">Read the code</a>
        </Card>
      </div>
      <div className="col mt-14">
        <h3 className="mb-1 text-[17px] font-semibold">More on GitHub</h3>
        <Rows items={moreProjects} />
      </div>
    </section>
  );
}
