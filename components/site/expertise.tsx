import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { ai, security, software } from "@/lib/data";
import { Pen } from "./pen";
import { Question } from "./question";
import { MovingTools, Plate, Tools } from "./tech";
import { Points } from "./work";

function Track({ title, intro, children }: { title: string; intro: string; children: React.ReactNode }) {
  return (
    <section className="col pt-16 first-of-type:pt-2 sm:pt-20 plain:pt-6">
      <h3 className="relative text-[23px] leading-[1.25] font-semibold tracking-[-0.02em] plain:text-xl"><Pen action="highlight" color="var(--hi)">{title}</Pen></h3>
      <p className="mt-2.5 text-soft">{intro}</p>
      <div className="mt-7 space-y-9 plain:mt-3 plain:space-y-4">{children}</div>
    </section>
  );
}

const Label = ({ children }: { children: React.ReactNode }) => <h4 className="mb-4 text-[17px] font-semibold plain:mb-1">{children}</h4>;

/** A sheet of paper that unfolds, taped on like the project cards. Plain mode shows everything at once. */
function Unfold({ lead, name, text, open, tape, children }: { lead: React.ReactNode; name: string; text: string; open?: boolean; tape?: string; children: React.ReactNode }) {
  return (
    <>
      <div className="fun relative rounded-sm border bg-page shadow-[0_24px_50px_-36px_rgb(20_40_90/.55)]">
        {tape && <span aria-hidden className="absolute -top-3.5 left-1/2 h-7 w-28 -translate-x-1/2 opacity-90" style={{ background: tape, rotate: "-2deg" }} />}
        <details open={open} className="unfold group">
          <summary className="flex cursor-pointer list-none items-center gap-x-5 gap-y-4 p-5 max-sm:flex-wrap sm:px-6 [&::-webkit-details-marker]:hidden">
            {lead}
            <span className="flex-1 max-sm:order-last max-sm:basis-full">
              <b className="block text-[17px] leading-snug font-semibold">{name}</b>
              <span className="mt-0.5 block text-[16px] leading-normal text-soft">{text}</span>
            </span>
            <span aria-hidden className="grid size-9 shrink-0 place-items-center text-2xl leading-none text-pen transition-transform group-open:rotate-45 max-sm:ml-auto">+</span>
          </summary>
          <div className="px-5 pt-1 pb-6 sm:px-6">{children}</div>
        </details>
      </div>
      <div className="dull"><p className="font-semibold">{name}</p><p className="mb-2">{text}</p>{children}</div>
    </>
  );
}

export function Expertise() {
  const { project } = software, cert = ai.certificate;
  return (
    <section id="expertise" className="py-16 sm:py-24 plain:py-10">
      <div className="col"><Question plain="Expertise">What are you good at?</Question></div>

      <Track title={software.title} intro={software.intro}>
        <Unfold open tape="var(--note-b)" lead={<Plate logo={project.logo} />} name={project.name} text={project.text}><Points wide items={project.points} /></Unfold>
        <MovingTools title="Tech stack" items={software.tools} />
      </Track>

      <Track title={ai.title} intro={ai.intro}>
        <Points wide items={ai.points} />
        <MovingTools reverse title="Tools and technologies" items={ai.tools} />
        {/* A certificate, taped to the page */}
        <div className="relative mx-auto flex w-fit max-w-full -rotate-1 flex-wrap items-center gap-x-5 gap-y-4 bg-note-o px-7 py-6 text-[#14171f] shadow-[0_16px_28px_-20px_rgb(20_40_90/.7)] sm:ml-0 plain:m-0 plain:rotate-0 plain:bg-transparent plain:p-0 plain:text-foreground plain:shadow-none">
          <span aria-hidden className="fun absolute -top-3 left-8 h-6 w-20 -rotate-3 bg-note-b opacity-90" />
          <span aria-hidden className="fun grid size-12 shrink-0 place-items-center rounded-lg bg-white"><Image src={cert.logo} alt="" width={30} height={30} unoptimized className="size-[30px]" /></span>
          <p className="leading-snug">
            <b className="block text-[19px] font-semibold">{cert.name}</b>
            <span className="text-[15px] opacity-75">Certification, {cert.issuer}</span>
          </p>
          {cert.href && <a href={cert.href} target="_blank" rel="noopener" className="inline-flex min-h-11 items-center gap-1 text-[15px] font-medium underline">View credential<ArrowUpRight aria-hidden className="size-4" /></a>}
        </div>
      </Track>

      <Track title={security.title} intro={security.intro}>
        <div>
          <Label>VAPT engagements</Label>
          <ul>
            {security.engagements.map((e) => (
              <li key={e.name} className="flex items-center gap-5 border-t border-dashed py-3.5 first:border-0 first:pt-0 plain:py-1.5">
                <Plate logo={e.logo} icon={e.icon} />
                <p className="leading-snug"><b className="block font-semibold">{e.name}</b><span className="text-[16px] text-soft">{e.text}</span></p>
              </li>
            ))}
          </ul>
        </div>
        <div><Label>Security skills</Label><Points wide items={security.points} /></div>
        <div>
          <Label>Security tools</Label>
          <dl>
            {security.tools.map((g) => (
              <div key={g.group} className="grid items-center gap-x-5 gap-y-3 border-t border-dashed py-4 first:border-0 first:pt-0 sm:grid-cols-[11rem_1fr] plain:py-1.5">
                <dt className="leading-snug font-semibold">{g.group}</dt>
                <dd><Tools items={g.items} label={g.group} /></dd>
              </div>
            ))}
          </dl>
        </div>
      </Track>
    </section>
  );
}
