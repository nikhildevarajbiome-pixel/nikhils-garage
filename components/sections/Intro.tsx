import ScrubText from "@/components/animations/ScrubText";
import Reveal from "@/components/animations/Reveal";
import MagneticButton from "@/components/ui/MagneticButton";

const INTRO =
  "I design and develop modern digital experiences that help businesses establish a strong online presence. From premium business websites to full-stack e-commerce platforms, I combine thoughtful design with reliable technology.";

export default function Intro() {
  return (
    <section aria-label="About in brief" className="relative px-gutter py-[18vh] lg:py-[24vh]">
      <div className="grid gap-10 lg:grid-cols-12">
        <p className="eyebrow text-mute lg:col-span-3">Introduction</p>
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
