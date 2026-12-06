/**
 * Timing of the helmet hand-off between the hero and the Introduction, in viewport heights of
 * scroll from the top of the page. Shared by Hero (pin + Venom helmet out) and IntroHelmet
 * (skull helmet in, then down into the Introduction).
 */
export const HANDOFF = {
  /** The hero stays pinned for this long; the colour wipe (0 → 0.65) plays inside it. */
  pin: 1,
  /** Venom helmet rolls out to the right. */
  outStart: 0.62,
  outEnd: 0.92,
  /** Skull helmet rolls in from the left into the same spot (ends when the pin releases). */
  inStart: 0.7,
} as const;
