"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { VisuallyHidden } from "../../components/visually-hidden/visually-hidden";
import { AutoSize } from "../../motion/auto-size";
import { easing, effectDuration } from "../../motion/tokens";
import { cx } from "../../utils/cx";
import { useCalmMotion } from "../shared";

/**
 * RotatingText: a word in a sentence that cycles through alternatives
 * ("Design for *teams*, *makers*, *agencies*"). The old word lifts away, the new
 * one rises in, and the slot's real width eases to the new word's, so the
 * words around it glide over instead of jumping.
 *
 * Changing text every few seconds would be noise to a screen reader, so it
 * hears the whole list once instead. With reduced motion the first word stays.
 */

export interface RotatingTextProps {
  words: string[];
  /** Seconds each word stays. */
  interval?: number;
  /**
   * Times the whole list is shown before it rests on the first word. Default 3:
   * a text effect makes its point and stops. `Infinity` never rests.
   */
  cycles?: number;
  className?: string;
}

export function RotatingText({ words, interval = effectDuration.sweep, cycles = 3, className }: RotatingTextProps) {
  const [step, setStep] = useState(0);
  const calm = useCalmMotion();
  // After `cycles` passes the word is back on the first one, and stays there.
  const last = cycles * words.length;
  const index = step % words.length;

  useEffect(() => {
    if (calm || words.length < 2 || step >= last) return;
    const id = setTimeout(() => setStep((n) => n + 1), interval * 1000);
    return () => clearTimeout(id);
  }, [calm, words.length, interval, step, last]);

  return (
    <span className={cx("inline-flex", className)}>
      <VisuallyHidden>{words.join(", ")}</VisuallyHidden>
      <AutoSize aria-hidden duration={0.45}>
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={words[index]}
            className="inline-block whitespace-nowrap"
            initial={{ y: "100%", opacity: 0 }}
            animate={{ y: "0%", opacity: 1 }}
            exit={{ y: "-100%", opacity: 0 }}
            transition={{ duration: effectDuration.reveal, ease: easing.enter }}
          >
            {words[index]}
          </motion.span>
        </AnimatePresence>
      </AutoSize>
    </span>
  );
}
