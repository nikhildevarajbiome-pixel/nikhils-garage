"use client";

import { useEffect, useRef } from "react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { MQ, registerGsap } from "@/lib/animation-utils";

/**
 * Scroll-driven F1 car.
 * As the track scrolls through the viewport the car drives across it: scrolling down drives it
 * right, scrolling up turns it round and drives it left. Wheels are separate images that spin by
 * exactly the distance travelled (distance / circumference), so they never slip.
 * Reduced motion: the car is parked in the middle and nothing moves.
 *
 * Wheel centres and diameters are percentages of each car image (public/f1/car-*.webp).
 * The wheel sprites are perfect circles centred on the axle (hub), so they spin without wobbling.
 */
const CARS = {
  right: {
    src: "/f1/car-right.webp",
    ratio: 1000 / 247,
    wheels: [
      { src: "/f1/wheel-right-0.webp", x: 13.96, y: 66.78, d: 15.43 },
      { src: "/f1/wheel-right-1.webp", x: 79.18, y: 67.5, d: 15.46 },
    ],
  },
  left: {
    src: "/f1/car-left.webp",
    ratio: 1000 / 235,
    wheels: [
      { src: "/f1/wheel-left-0.webp", x: 21.02, y: 66.81, d: 14.64 },
      { src: "/f1/wheel-left-1.webp", x: 86.37, y: 66.09, d: 15.19 },
    ],
  },
} as const;

type Dir = keyof typeof CARS;

export default function F1Track() {
  const trackRef = useRef<HTMLDivElement>(null);
  const carRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const track = trackRef.current;
    const car = carRef.current;
    if (!track || !car) return;
    if (window.matchMedia(MQ.reduce).matches) {
      track.dataset.parked = "true";
      return;
    }
    registerGsap();
    const wheels: Record<Dir, HTMLElement[]> = {
      right: Array.from(car.querySelectorAll<HTMLElement>(".f1-car-right .f1-wheel")),
      left: Array.from(car.querySelectorAll<HTMLElement>(".f1-car-left .f1-wheel")),
    };

    let trackWidth = 0;
    let carWidth = 0;
    let streakTimer = 0;
    const measure = () => {
      trackWidth = track.clientWidth;
      carWidth = car.offsetWidth;
    };
    measure();

    const render = (progress: number, direction: number) => {
      // Enters fully off one edge, leaves fully off the other.
      const x = -carWidth + progress * (trackWidth + carWidth);
      const dir: Dir = direction < 0 ? "left" : "right";
      if (track.dataset.dir !== dir) track.dataset.dir = dir;

      // Rotation = distance / circumference, per wheel (front and rear differ slightly).
      // Diameter is a share of the car width.
      car.style.transform = `translate3d(${x.toFixed(1)}px, 0, 0)`;
      CARS[dir].wheels.forEach((wheel, i) => {
        const spin = (x / (Math.PI * ((carWidth * wheel.d) / 100))) * 360;
        const el = wheels[dir][i];
        if (el) el.style.transform = `translate(-50%, -50%) rotate(${(spin % 360).toFixed(2)}deg)`;
      });

      track.dataset.moving = "true";
      window.clearTimeout(streakTimer);
      streakTimer = window.setTimeout(() => {
        track.dataset.moving = "false";
      }, 140);
    };

    const trigger = ScrollTrigger.create({
      trigger: track,
      start: "top bottom",
      end: "bottom top",
      onRefresh: (self) => {
        measure();
        render(self.progress, self.direction || 1);
      },
      onUpdate: (self) => render(self.progress, self.direction),
    });
    render(trigger.progress, 1);
    track.dataset.moving = "false";

    return () => {
      window.clearTimeout(streakTimer);
      trigger.kill();
    };
  }, []);

  return (
    <div
      ref={trackRef}
      data-dir="right"
      className="f1-track relative overflow-hidden"
      aria-hidden="true"
    >
      {/* Track surface: kerb line and dashed racing line */}
      <span className="f1-track-line" />

      <div ref={carRef} className="f1-car">
        <span className="f1-streaks" />
        {(Object.keys(CARS) as Dir[]).map((dir) => (
          <span key={dir} className={`f1-car-body f1-car-${dir}`} style={{ aspectRatio: `${CARS[dir].ratio}` }}>
            {/* eslint-disable-next-line @next/next/no-img-element -- transparent sprite layers, sized by CSS */}
            <img src={CARS[dir].src} alt="" width={1000} height={Math.round(1000 / CARS[dir].ratio)} loading="lazy" decoding="async" draggable={false} />
            {CARS[dir].wheels.map((wheel) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                key={wheel.src}
                src={wheel.src}
                alt=""
                className="f1-wheel"
                loading="lazy"
                decoding="async"
                draggable={false}
                style={{ left: `${wheel.x}%`, top: `${wheel.y}%`, width: `${wheel.d}%` }}
              />
            ))}
          </span>
        ))}
      </div>
    </div>
  );
}
