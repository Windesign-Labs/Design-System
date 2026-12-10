import { duration, easing } from "./tokens";

/**
 * rowPresence: motion props for a row that joins or leaves a list. Spread
 * them on a `motion.li` (or `motion.div`) inside `AnimatePresence`: the row's
 * height grows from nothing and shrinks back, so the rows below it glide
 * instead of jumping, and a box around the list (`SmoothHeight`, a `Frame`)
 * follows. The row clips only while it moves, so its focus ring shows once it
 * settles. With reduced motion it only fades.
 *
 * Padding or a gap on the row itself would not shrink with it: give the row
 * no padding and put the spacing on a child inside it.
 *
 * ```tsx
 * const reduce = useReducedMotion();
 * <AnimatePresence initial={false}>
 *   {rows.map((r) => (
 *     <motion.li key={r.id} {...rowPresence(reduce)}>
 *       <div className="pt-2"><Row row={r} /></div>
 *     </motion.li>
 *   ))}
 * </AnimatePresence>
 * ```
 */
export function rowPresence(reduce?: boolean | null) {
  if (reduce) {
    return {
      initial: { opacity: 0 },
      animate: { opacity: 1 },
      exit: { opacity: 0 },
      transition: { duration: duration.base, ease: easing.standard },
    };
  }
  return {
    initial: { height: 0, opacity: 0, overflow: "hidden" },
    animate: { height: "auto", opacity: 1, transitionEnd: { overflow: "visible" } },
    exit: { height: 0, opacity: 0, overflow: "hidden" },
    transition: { duration: duration.move, ease: easing.standard },
  };
}
