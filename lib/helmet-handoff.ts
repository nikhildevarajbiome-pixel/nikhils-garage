/**
 * Scroll timing of the hero's two-helmet sequence, in viewport heights from the top of the page.
 * The hero stays pinned throughout: the Venom helmet (already in colour) slides out as the skull
 * helmet slides in black and white, then the skull helmet colours in.
 */
export const HANDOFF = {
  pin: 1.3,
  swapStart: 0.08,
  swapEnd: 0.55,
  colourStart: 0.6,
  colourEnd: 1.2,
} as const;
