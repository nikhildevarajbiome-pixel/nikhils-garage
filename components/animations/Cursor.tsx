"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { MQ } from "@/lib/animation-utils";

type CursorState = "default" | "link" | "view";

/**
 * Custom cursor. Fine pointers only — disabled on touch devices and for reduced motion.
 * Elements opt in with data-cursor="view"; data-cursor="small" keeps the dot small over short labels; links and buttons get a larger ring automatically.
 */
export default function Cursor() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const circleRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const circle = circleRef.current;
    const label = labelRef.current;
    if (!wrap || !circle || !label) return;

    const mm = gsap.matchMedia();
    mm.add(MQ.pointer, () => {
      const html = document.documentElement;
      html.classList.add("has-cursor");

      gsap.set(wrap, { xPercent: -50, yPercent: -50, autoAlpha: 0 });
      gsap.set(circle, { scale: 0.11 });
      gsap.set(label, { autoAlpha: 0 });

      const xTo = gsap.quickTo(wrap, "x", { duration: 0.35, ease: "power3" });
      const yTo = gsap.quickTo(wrap, "y", { duration: 0.35, ease: "power3" });

      let state: CursorState = "default";
      let visible = false;

      const apply = (next: CursorState) => {
        if (next === state) return;
        state = next;
        circle.style.mixBlendMode = next === "view" ? "normal" : "difference";
        circle.style.backgroundColor = next === "view" ? "#455ce9" : "#ffffff";
        gsap.to(circle, {
          scale: next === "view" ? 1 : next === "link" ? 0.4 : 0.11,
          duration: 0.5,
          ease: "power3.out",
          overwrite: "auto",
        });
        gsap.to(label, {
          autoAlpha: next === "view" ? 1 : 0,
          duration: 0.25,
          overwrite: "auto",
        });
      };

      const onMove = (e: PointerEvent) => {
        if (e.pointerType === "touch") return;
        if (!visible) {
          visible = true;
          gsap.set(wrap, { x: e.clientX, y: e.clientY });
          gsap.to(wrap, { autoAlpha: 1, duration: 0.3 });
        }
        xTo(e.clientX);
        yTo(e.clientY);
      };

      const onOver = (e: PointerEvent) => {
        const el = e.target as Element | null;
        if (!el || !el.closest) return;
        if (el.closest("[data-cursor='view']")) apply("view");
        else if (el.closest("[data-cursor='small']")) apply("default");
        else if (el.closest("a, button, [role='button'], summary")) apply("link");
        else apply("default");
      };

      const onLeaveDoc = () => {
        visible = false;
        gsap.to(wrap, { autoAlpha: 0, duration: 0.25 });
      };

      window.addEventListener("pointermove", onMove, { passive: true });
      document.addEventListener("pointerover", onOver, { passive: true });
      document.documentElement.addEventListener("mouseleave", onLeaveDoc);

      return () => {
        window.removeEventListener("pointermove", onMove);
        document.removeEventListener("pointerover", onOver);
        document.documentElement.removeEventListener("mouseleave", onLeaveDoc);
        html.classList.remove("has-cursor");
        gsap.set([wrap, circle, label], { clearProps: "all" });
      };
    });

    return () => mm.revert();
  }, []);

  return (
    <div
      ref={wrapRef}
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 z-[120]"
      style={{ visibility: "hidden" }}
    >
      <div ref={circleRef} className="size-24 rounded-full bg-white mix-blend-difference" />
      <span
        ref={labelRef}
        className="absolute inset-0 grid place-items-center text-[0.7rem] font-medium uppercase tracking-[0.14em] text-white"
        style={{ visibility: "hidden" }}
      >
        View
      </span>
    </div>
  );
}
