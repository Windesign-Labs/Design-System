/**
 * JS mirror of the motion tokens for the `motion` library, which takes numbers
 * (bezier arrays, seconds) rather than CSS strings. `tokens.test.ts` fails if
 * these drift from @agenticuix/tokens, so change values in packages/tokens first.
 */
export const easing = {
  /** motion.easing.enter — decelerating entrances and state changes */
  enter: [0.22, 1, 0.36, 1],
  /** motion.easing.standard — in-place state changes */
  standard: [0.4, 0, 0.2, 1],
  /** motion.easing.overshoot — small settle past the target */
  overshoot: [0.34, 1.2, 0.64, 1],
  /** motion.easing.exit — accelerating exits */
  exit: [0.4, 0, 1, 1],
  /** motion.easing.glide — sliding selection highlights and expanding panels */
  glide: [0.2, 0.8, 0.2, 1],
  /** motion.easing.sheet — sheets and modals moving in from an edge */
  sheet: [0.32, 0.72, 0, 1],
} as const;

/** An `easing` entry as a CSS timing function, for the Web Animations API. */
export const cssEasing = (name: keyof typeof easing) => `cubic-bezier(${easing[name].join(", ")})`;

/**
 * Interface durations in seconds (motion.duration.* in @agenticuix/tokens),
 * for `motion` transitions that sit beside CSS ones. `tokens.test.ts` checks them.
 */
export const duration = {
  fast: 0.1,
  base: 0.15,
  moderate: 0.2,
  slow: 0.25,
  /** motion.duration.move — highlights sliding, panels expanding, cross-fades */
  move: 0.3,
} as const;

/**
 * Spring for layout moves: rows shifting and shared-layout elements gliding
 * between positions. Springs have no CSS equivalent, so this lives only here.
 */
export const layoutSpring = { type: "spring", stiffness: 260, damping: 30, mass: 0.8 } as const;

/**
 * Effect timings in seconds, for the canvas and `motion` driven effects
 * (motion.duration.* in @agenticuix/tokens). `tokens.test.ts` checks them too.
 */
export const effectDuration = {
  reveal: 0.6,
  hold: 1.2,
  sweep: 2.4,
  loop: 6,
  ambient: 12,
  marquee: 40,
} as const;

/**
 * The one press (motion.press.* in @agenticuix/tokens), for `motion` driven
 * pressables (`whileTap`). Every press sinks about 1-2px a side: pick the
 * scale by target size, never a new number. Same timing and curve everywhere.
 * `tokens.test.ts` checks these too.
 */
export const press = {
  /** Buttons and controls 80-200px wide */
  scale: 0.98,
  /** Small square targets: icon buttons, avatars, swatches (32-40px) */
  scaleSmall: 0.9,
  /** Tiny targets inside fields and chips, checkboxes, stars (16-24px) */
  scaleIcon: 0.84,
  /** Full-width rows: accordion headings, list rows, cards */
  scaleWide: 0.995,
  /** Sinking in while held, seconds */
  in: 0.22,
  /** Easing back out on release, seconds */
  out: 0.42,
  /** motion.press.easing: an ease-out curve, quick to respond and soft to settle */
  easing: easing.enter,
} as const;
