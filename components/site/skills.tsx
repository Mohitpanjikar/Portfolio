import { skills } from "@/lib/data";
import { Question } from "./question";
import { StickerBox } from "./sticker-box";

export function Skills() {
  return (
    <section id="skills" className="py-16 sm:py-24 plain:py-10">
      <div className="col"><Question plain="Skills">What’s your stack?</Question></div>
      <div className="mx-auto mb-10 w-full max-w-[1040px] px-5 plain:hidden"><StickerBox /></div>
      <div className="col">
        <dl>
          {skills.map((s) => (
            <div key={s.group} className="grid gap-x-5 border-t border-dashed py-3 first:border-0 sm:grid-cols-[11rem_1fr]">
              <dt className="font-semibold">{s.group}</dt>
              <dd className="text-[16px] text-soft">{s.items.join(", ")}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
