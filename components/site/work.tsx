import { jobs } from "@/lib/data";
import { Expertise } from "./expertise";
import { Question } from "./question";
import { Plate, Tools } from "./tech";

export function Work() {
  return (
    <>
      <section id="work" className="col py-16 sm:py-24 plain:py-10">
        <Question plain="Experience">Where have you worked?</Question>
        <div className="space-y-12 plain:space-y-8">
          {jobs.map((j) => (
            <article key={j.company} className="grid gap-x-8 gap-y-4 sm:grid-cols-[12.5rem_1fr]">
              <header className="leading-snug">
                <Plate logo={j.logo} />
                <h3 className="mt-3.5 text-[17px] font-semibold plain:mt-0">{j.company}</h3>
                <p className="mt-1 text-[15px]">{j.role}</p>
                <p className="mt-2 text-[14px] leading-normal text-soft">{j.dates}<br />{j.type}<br />{j.place}</p>
              </header>
              <div>
                <p>{j.summary}</p>
                <details className="unfold fun group mt-2">
                  <summary className="inline-flex min-h-11 cursor-pointer list-none items-center gap-2 text-[15px] font-medium text-pen [&::-webkit-details-marker]:hidden">What I did there <span aria-hidden className="text-lg leading-none transition-transform group-open:rotate-45">+</span></summary>
                  <Points items={j.points} />
                </details>
                <div className="dull mt-3"><Points items={j.points} /></div>
                <div className="mt-3"><Tools items={j.tools} as="badges" label={`Tools used at ${j.company}`} /></div>
              </div>
            </article>
          ))}
        </div>
      </section>
      <Expertise />
    </>
  );
}

export function Points({ items, wide }: { items: string[]; wide?: boolean }) {
  return (
    <ul className={`text-[16px] leading-normal ${wide ? "grid gap-x-8 gap-y-2.5 sm:grid-cols-2" : "space-y-1.5 pb-2"}`}>
      {items.map((p) => <li key={p} className="relative pl-5 before:absolute before:top-[0.72em] before:left-0 before:h-[1.5px] before:w-2.5 before:bg-mark">{p}</li>)}
    </ul>
  );
}
