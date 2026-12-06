"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { runMedia } from "@/lib/animation-utils";
import { HANDOFF } from "@/lib/helmet-handoff";

const SRC = "/hero/helmet-skull.webp";
const W = 820;
const H = 713;

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
const easeIn = (t: number) => t * t * t;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/**
 * The second (skull) helmet. Its home is a slot in the Introduction, but with motion on it
 * flies there from the hero: while the hero is pinned and the Venom helmet rolls out to the
 * right, the skull rolls in from the left into the same spot, then rides down the page into
 * the slot, stays while you read, and rolls off to the left as the section leaves.
 * The flying copy is one fixed element whose transform is a pure function of the scroll
 * position, so scrolling back up plays everything in reverse.
 */
export default function IntroHelmet() {
  const slotRef = useRef<HTMLDivElement>(null);
  const flyRef = useRef<HTMLDivElement>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    const slot = slotRef.current;
    const fly = flyRef.current;
    if (!mounted || !slot || !fly) return;
    const staticImg = slot.querySelector<HTMLElement>("[data-static]");
    const section = slot.closest("section");
    const heroHelmet = document.querySelector<HTMLElement>(".hero-helmet");
    if (!section || !heroHelmet) return;

    return runMedia(slot, (c) => {
      if (c.reduce) return;
      if (staticImg) staticImg.style.visibility = "hidden";

      // Layout, measured on every ScrollTrigger refresh (pin spacers included).
      let vh = 1;
      let vw = 1;
      let heroX = 0; // centre of the Venom helmet in the pinned hero (viewport px)
      let heroY = 0;
      let heroScale = 1;
      let slotX = 0; // slot centre in document px
      let slotY = 0;
      let slotW = 1;
      let pinEnd = 0;
      let travelEnd = 1;
      let exitStart = 0;
      let exitEnd = 1;
      let heroH = 1;
      let helmetH = 1;
      const measure = () => {
        vh = window.innerHeight;
        vw = document.documentElement.clientWidth;
        const sy = window.scrollY;
        heroH = vh;
        helmetH = heroHelmet.offsetHeight;
        heroX = heroHelmet.offsetLeft + heroHelmet.offsetWidth / 2;
        heroY = heroHelmet.offsetTop + helmetH * 0.5;
        const r = slot.getBoundingClientRect();
        slotW = Math.max(1, r.width);
        slotX = r.left + r.width / 2;
        slotY = r.top + sy + r.height / 2;
        heroScale = (heroHelmet.offsetWidth * 0.9) / slotW;
        pinEnd = vh * HANDOFF.pin;
        travelEnd = Math.max(pinEnd + vh * 0.3, slotY - vh * 0.55);
        const sr = section.getBoundingClientRect();
        const bottom = sr.bottom + sy;
        exitStart = Math.max(travelEnd + 1, bottom - vh * 0.45);
        exitEnd = bottom;
        last = -1;
      };

      let last = -1;
      const render = () => {
        const s = window.scrollY;
        if (s === last) return;
        last = s;
        const inStart = vh * HANDOFF.inStart;
        if (s <= inStart || s >= exitEnd) {
          fly.style.visibility = "hidden";
          return;
        }
        fly.style.visibility = "visible";

        // where the Venom helmet sits on screen: fixed while the hero is pinned, then scrolls up
        const leave = Math.min(1, s / heroH);
        const anchorY = heroY + leave * helmetH * 0.12 - Math.max(0, s - pinEnd);
        const slotScreenY = slotY - s;

        let x: number;
        let y: number;
        let scale: number;
        let rot: number;
        if (s < pinEnd) {
          // roll in from the left into the Venom helmet's spot
          const t = easeOut(clamp01((s - inStart) / (pinEnd - inStart)));
          x = lerp(-vw * 0.6, heroX, t);
          y = anchorY;
          scale = heroScale;
          rot = lerp(-42, 0, t);
        } else if (s < travelEnd) {
          // ride down into the Introduction slot
          const q = easeInOut(clamp01((s - pinEnd) / (travelEnd - pinEnd)));
          x = lerp(heroX, slotX, q);
          y = lerp(anchorY, slotScreenY, q);
          scale = lerp(heroScale, 1, q);
          rot = Math.sin(q * Math.PI) * -10;
        } else {
          // resting in the slot, then rolling out to the left
          const e = easeIn(clamp01((s - exitStart) / (exitEnd - exitStart)));
          x = lerp(slotX, -slotW, e);
          y = slotScreenY;
          scale = 1;
          rot = lerp(0, -32, e);
        }
        fly.style.transform = `translate3d(${(x - slotW / 2).toFixed(1)}px,${(y - (slotW * H) / W / 2).toFixed(1)}px,0) rotate(${rot.toFixed(2)}deg) scale(${scale.toFixed(3)})`;
      };

      const onRefresh = () => {
        measure();
        fly.style.width = `${slotW}px`;
        render();
      };
      ScrollTrigger.addEventListener("refresh", onRefresh);
      onRefresh();
      gsap.ticker.add(render);

      return () => {
        ScrollTrigger.removeEventListener("refresh", onRefresh);
        gsap.ticker.remove(render);
        fly.style.visibility = "hidden";
        fly.style.transform = "";
        if (staticImg) staticImg.style.visibility = "";
      };
    });
  }, [mounted]);

  return (
    <>
      <div ref={slotRef} className="intro-helmet" aria-hidden="true">
        <div data-static className="intro-helmet-inner">
          <Image src={SRC} alt="" width={W} height={H} sizes="(min-width: 1024px) 24vw, 70vw" className="h-auto w-full" />
          <span className="intro-helmet-shadow" />
        </div>
      </div>
      {mounted &&
        createPortal(
          <div ref={flyRef} className="intro-helmet-fly" aria-hidden="true">
            <Image src={SRC} alt="" width={W} height={H} sizes="(min-width: 1024px) 40vw, 90vw" className="h-auto w-full" />
          </div>,
          document.body,
        )}
    </>
  );
}
