import MagneticButton from "@/components/ui/MagneticButton";

export default function NotFound() {
  return (
    <section className="flex min-h-svh flex-col justify-center gap-10 px-gutter">
      <p className="eyebrow text-mute">404</p>
      <h1 className="display-l max-w-[14ch]">This page doesn&apos;t exist.</h1>
      <div>
        <MagneticButton href="/">Back to home</MagneticButton>
      </div>
    </section>
  );
}
