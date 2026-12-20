import { Hero } from "@/components/site/hero";
import { CommandMenu } from "@/components/site/command-menu";
import { Contact } from "@/components/site/contact";
import { Projects } from "@/components/site/projects";
import { Scribble } from "@/components/site/scribble";
import { SiteDock } from "@/components/site/site-dock";
import { Skills } from "@/components/site/skills";
import { SmoothScroll } from "@/components/site/smooth-scroll";
import { Teaching } from "@/components/site/teaching";
import { Work } from "@/components/site/work";

export default function Home() {
  return (
    <>
      {/* Makes SVG outlines look hand drawn */}
      <svg aria-hidden width="0" height="0" className="absolute">
        <filter id="rough" x="-5%" y="-20%" width="110%" height="140%">
          <feTurbulence type="fractalNoise" baseFrequency=".02" numOctaves="2" seed="4" result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale="6" />
        </filter>
      </svg>
      <main>
        <Hero />
        <Work />
        <Projects />
        <Teaching />
        <Skills />
        <Contact />
      </main>
      <Scribble />
      <SiteDock />
      <CommandMenu />
      <SmoothScroll />
    </>
  );
}
