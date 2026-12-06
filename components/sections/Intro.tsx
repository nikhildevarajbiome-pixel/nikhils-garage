import ScrubText from "@/components/animations/ScrubText";
import Reveal from "@/components/animations/Reveal";
import MagneticButton from "@/components/ui/MagneticButton";
import IntroHelmet from "@/components/sections/IntroHelmet";

const INTRO =
  "I design and develop modern digital experiences that help businesses establish a strong online presence. From premium business websites to full-stack e-commerce platforms, I combine thoughtful design with reliable technology.";

export default function Intro() {
  return (
    <section aria-label="About in brief" className="relative overflow-x-clip px-gutter py-[10vh] lg:py-[12vh]">
      <div className="grid gap-10 lg:grid-cols-12">
        <div className="flex flex-col gap-8 lg:col-span-3 lg:gap-12">
          <p className="eyebrow text-mute">Introduction</p>
          <IntroHelmet />
        </div>
        <div className="lg:col-span-8 lg:col-start-4">
          <ScrubText text={INTRO} className="lead" />
          <Reveal className="mt-12">
            <MagneticButton href="/#about">About Me</MagneticButton>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
