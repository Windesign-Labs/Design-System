"use client";

import { useEffect, useRef, useState } from "react";
import { animate } from "motion/react";
import type { Transition } from "motion/react";

/**
 * Numbers that glide to their new values instead of jumping. Charts that draw
 * their own paths tween the figures behind a path, not the path string, so a
 * curve morphs point by point and a hover in the middle still reads true.
 *
 * A change part-way through starts from where the numbers are, so quick
 * switches never snap back. A list that changes length appears in place.
 */
export function useTween(target: readonly number[], transition: Transition & { duration?: number }): readonly number[] {
  const [shown, setShown] = useState<readonly number[]>(target);
  const live = useRef<readonly number[]>(target);
  const key = target.join(",");
  useEffect(() => {
    const from = live.current;
    const settle = (next: readonly number[]) => {
      live.current = next;
      setShown(next);
    };
    if (from.join(",") === key) return;
    if (from.length !== target.length || transition.duration === 0) {
      settle(target);
      return;
    }
    const controls = animate(0, 1, {
      ...transition,
      onUpdate: (p) => settle(p >= 1 ? target : target.map((v, i) => from[i]! + (v - from[i]!) * p)),
    });
    return () => controls.stop();
    // `key` stands for `target`, which is a new array on every render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, transition.duration]);
  return shown.length === target.length ? shown : target;
}

export interface Point {
  x: number;
  y: number;
}

/** A smooth curve through every point (Catmull-Rom), as a list of short steps. */
export function sampleCurve(points: readonly Point[], steps = 16): Point[] {
  const out: Point[] = [];
  for (let i = 0; i < points.length - 1; i++) {
    const a = points[i - 1] ?? points[i]!;
    const b = points[i]!;
    const c = points[i + 1]!;
    const d = points[i + 2] ?? c;
    for (let s = 0; s < steps; s++) {
      const t = s / steps;
      const at = (p0: number, p1: number, p2: number, p3: number) =>
        0.5 * (2 * p1 + (p2 - p0) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (3 * p1 - p0 - 3 * p2 + p3) * t * t * t);
      out.push({ x: at(a.x, b.x, c.x, d.x), y: at(a.y, b.y, c.y, d.y) });
    }
  }
  const last = points[points.length - 1];
  if (last) out.push(last);
  return out;
}

export const linePath = (points: readonly Point[]) => points.map((p, i) => `${i ? "L" : "M"}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join("");
