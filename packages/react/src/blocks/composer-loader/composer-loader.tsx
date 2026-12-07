"use client";
// The rim-orbit mechanics were first adapted from BoardUI (MIT); see THIRD_PARTY_NOTICES.md.
// The look is our own: one pen line in the accent, no iridescent glow.

import { useTemplateCopy } from "../../foundations/template-copy";

import { useEffect, useId, useRef, useState } from "react";
import type { CSSProperties, ReactNode } from "react";
import { cx } from "../../utils/cx";

/**
 * Composer Loader — a loading state that wraps a chat composer while the agent
 * works: a single pen line in the accent, tracing the composer's rim, the
 * way a pen rule draws along a focused field.
 *
 * The line is a dash segment on an SVG stroke of the composer's shape
 * (pathLength-normalized, so it travels at constant speed and bends around
 * the corners). Two softer layers are available for louder placements — a
 * tight glow (`glow`) and a wide bloom (`bloom`) — with every soft layer's
 * head pulled back behind the tip; both are off by default. Pass `colors`
 * for a four-colour gradient instead of the accent.
 *
 * The component paints the pill surface itself and layers the light above
 * it, so the wrapped composer must not paint its own background:
 *
 *   <ComposerLoader active={isWaitingForReply}>
 *     <Composer className="bg-transparent shadow-none" />
 *   </ComposerLoader>
 *
 * `active` fades the whole effect in and out (450ms), so toggling it on
 * send / reply reads as the composer lighting up rather than snapping.
 */

export interface ComposerLoaderProps {
  children: ReactNode;
  /** Show the light. Fades in/out — flip it while awaiting a response. */
  active?: boolean;
  /** Four gradient colours, spread across the pill left → right. Defaults to the solid accent. */
  colors?: [string, string, string, string];
  /** Add the tight glow layer around the line. Off by default. */
  glow?: boolean;
  /** Seconds per full lap. */
  speed?: number;
  /** Overall light opacity. */
  intensity?: number;
  /** How far the bloom bleeds inward from the rim, px. 0 (the default) draws no bloom. */
  bloom?: number;
  /** Bloom layer opacity. */
  bloomStrength?: number;
  /** How much of the perimeter the band occupies, degrees (of 360). */
  arc?: number;
  /** Reverse the travel direction. */
  reverse?: boolean;
  /**
   * Corner radius: px, or any CSS length such as `var(--radius-panel)` so the
   * light follows the theme's corner token. Defaults to a full pill.
   */
  radius?: number | string;
  /** Width of the crisp line, px; the tight glow scales with it. */
  line?: number;
  /** Draw the wide bloom alone, no line or tight glow: a soft wash for a beam to lead. */
  bloomOnly?: boolean;
  /** Paint the pill surface behind the light (on by default). */
  surface?: boolean;
  /**
   * Fade the band's two ends instead of cutting them, 0–1: the fraction of
   * the band's length that ramps. Each layer is stacked as shorter, centred
   * copies at a fraction of its opacity; the blur melts the steps together.
   */
  taper?: number;
  /** How the light composites over what's beneath, e.g. `screen` to read as light on a surface. */
  blend?: CSSProperties["mixBlendMode"];
  /**
   * Moves the band forward along the lap, as a fraction of the perimeter
   * (0–1). Lets two loaders on one pill line up: a short beam with
   * `offset` equal to the difference of the two arcs (as fractions) leads
   * a wider glow tip to tip.
   */
  offset?: number;
  className?: string;
}

/**
 * The outline the light travels along. Under the squircle shape (CSS
 * `corner-shape: squircle`, a superellipse of exponent 4) the corners are
 * traced as that curve, so the line hugs the same corner the surface shows
 * instead of a circular one that the squircle clip cuts off.
 */
function outlinePath(w: number, h: number, r: number, squircle: boolean) {
  const rr = Math.min(r, w / 2, h / 2);
  if (!squircle || rr <= 0) {
    return `M${rr} 0H${w - rr}A${rr} ${rr} 0 0 1 ${w} ${rr}V${h - rr}A${rr} ${rr} 0 0 1 ${w - rr} ${h}H${rr}A${rr} ${rr} 0 0 1 0 ${h - rr}V${rr}A${rr} ${rr} 0 0 1 ${rr} 0Z`;
  }
  const steps = 24;
  const corners: [number, number, number][] = [
    [w - rr, rr, -Math.PI / 2],
    [w - rr, h - rr, 0],
    [rr, h - rr, Math.PI / 2],
    [rr, rr, Math.PI],
  ];
  const curve = (v: number) => Math.sign(v) * Math.sqrt(Math.abs(v));
  let d = `M${rr} 0`;
  for (const [cx, cy, start] of corners) {
    for (let i = 0; i <= steps; i++) {
      const t = start + (i / steps) * (Math.PI / 2);
      d += `L${(cx + rr * curve(Math.cos(t))).toFixed(2)} ${(cy + rr * curve(Math.sin(t))).toFixed(2)}`;
    }
  }
  return `${d}Z`;
}

/** Approximate length of the squircle outline, for the soft layers' offsets. */
function squirclePerimeter(w: number, h: number, r: number) {
  const rr = Math.min(r, w / 2, h / 2);
  let arc = 0;
  let prev = [1, 0];
  for (let i = 1; i <= 48; i++) {
    const t = (i / 48) * (Math.PI / 2);
    const next = [Math.sqrt(Math.cos(t)), Math.sqrt(Math.sin(t))];
    arc += Math.hypot(next[0]! - prev[0]!, next[1]! - prev[1]!);
    prev = next;
  }
  return 2 * (w + h) - 8 * rr + 4 * arc * rr;
}

function hexTriplet(hex: string) {
  return [
    parseInt(hex.slice(1, 3), 16),
    parseInt(hex.slice(3, 5), 16),
    parseInt(hex.slice(5, 7), 16),
  ];
}

export function ComposerLoader({
  children,
  active = true,
  colors,
  glow = false,
  speed = 4.5,
  intensity = 1,
  bloom = 0,
  bloomStrength = 0.3,
  arc = 120,
  reverse = false,
  radius,
  line = 2,
  bloomOnly = false,
  surface = true,
  taper = 0,
  blend,
  offset = 0,
  className,
}: ComposerLoaderProps) {
  const localize = useTemplateCopy();
  const gradientId = `bui-cl-${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const clipRef = useRef<HTMLSpanElement>(null);
  const [box, setBox] = useState({ w: 640, h: 52, r: 0, squircle: false });

  useEffect(() => {
    const el = clipRef.current;
    if (!el) return;
    const observer = new ResizeObserver(() =>
      setBox({
        w: Math.max(1, el.clientWidth),
        h: Math.max(1, el.clientHeight),
        // A CSS radius (a token) resolves here, so the SVG light can match it.
        r: parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0,
        squircle: /squircle|superellipse/.test(getComputedStyle(el).getPropertyValue("corner-shape")),
      }),
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Gradient centre (custom colours only): a pure blend of the middle two,
  // so the band never washes out to white.
  const mid = colors
    ? `rgb(${hexTriplet(colors[1])
        .map((v, i) => Math.round((v + hexTriplet(colors[2])[i]!) / 2))
        .join(",")})`
    : undefined;
  const ink = colors ? `url(#${gradientId})` : "var(--ds-color-accent-600)";

  const band = (arc / 360) * 100;
  const rx = typeof radius === "number" ? radius : radius ? box.r : box.h / 2;
  const cornerRadius = radius ?? 9999;
  const direction = reverse ? "reverse" : "normal";

  // Path units per px, for pulling each soft layer's head behind the tip.
  // Rounded-rect perimeter: straight runs plus the four corner arcs (for the
  // default pill, rx = h/2 and this reduces to 2(w−h) + πh).
  const cornerR = Math.min(rx, box.w / 2, box.h / 2);
  const squircle = box.squircle && rx < Math.min(box.w, box.h) / 2;
  const perimeter = Math.max(1, squircle ? squirclePerimeter(box.w, box.h, cornerR) : 2 * (box.w + box.h) - 8 * cornerR + 2 * Math.PI * cornerR);
  const outline = outlinePath(box.w, box.h, cornerR, squircle);
  const pxUnits = (px: number) => (px * 100) / perimeter;
  // A layer's delay is its phase: the larger the phase, the further BACK
  // along the lap the band sits (a negative delay is a head start). So
  // moving a band forward, `offset` included, means subtracting.
  const dashPhase = (len: number, backPx: number) =>
    (reverse ? pxUnits(backPx) : len - band + pxUnits(backPx)) - offset * 100;

  // Tapering stacks each layer as shorter, centred copies: the ramp at each
  // end is a staircase with one step per copy, so it takes many copies and
  // a little blur on the crisp line for the steps to melt into a gradient.
  const TAPER_STEPS = 14;
  const CRISP_BLUR = taper > 0 ? Math.max(0.5, line * 0.8) : 0;
  const stroke = (width: number, blur: number, opacity: number, dashLen: number, backPx: number) => {
    const copies = taper > 0 ? TAPER_STEPS : 1;
    return Array.from({ length: copies }, (_, index) => {
      // Copy 0 is the full band; each next one is shorter and moved forward
      // by half the difference, so all of them share one midpoint and the
      // ends thin out step by step.
      const len = dashLen * (1 - (taper * index) / copies);
      const phase = dashPhase(dashLen, backPx) - (dashLen - len) / 2;
      return (
        <path
          key={index}
          d={outline}
          pathLength={100}
          fill="none"
          stroke={ink}
          strokeWidth={width}
          strokeLinecap="round"
          strokeDasharray={`${len} ${100 - len}`}
          className="bui-composer-loader-rect"
          // SVG-native blur, not CSS filter: WebKit (iOS Safari and every iPhone
          // browser) ignores CSS filters on individual SVG elements, which
          // rendered the whole light razor-sharp on phones.
          filter={blur > 0 ? `url(#${gradientId}-b${String(blur).replace(".", "_")})` : undefined}
          style={{
            opacity: opacity / copies,
            animation: `bui-composer-loader-dash ${speed}s linear ${(phase * speed) / 100}s infinite ${direction}`,
          }}
        />
      );
    });
  };

  /** One feGaussianBlur per blur radius the layers use. The region is
   *  widened well past the stroke so the blur never clips at the filter
   *  bounds. */
  const blurFilter = (radius: number) => (
    <filter
      key={radius}
      id={`${gradientId}-b${String(radius).replace(".", "_")}`}
      x="-50%"
      y="-50%"
      width="200%"
      height="200%"
    >
      <feGaussianBlur stdDeviation={radius} />
    </filter>
  );

  return localize((
    <div className={cx("relative", className)}>
      {surface && (
        <span
          aria-hidden
          className={cx("absolute inset-0 bg-surface ring ring-line ring-inset", radius == null && "rounded-full")}
          style={{ borderRadius: cornerRadius }}
        />
      )}

      <span
        ref={clipRef}
        aria-hidden
        className={cx("pointer-events-none absolute inset-0 overflow-hidden", radius == null && "rounded-full")}
        style={{
          borderRadius: cornerRadius,
          opacity: active ? 1 : 0,
          transition: "opacity var(--ds-motion-duration-row-enter) var(--ds-motion-easing-out)",
          mixBlendMode: blend,
        }}
      >
        <svg
          width="100%"
          height="100%"
          viewBox={`0 0 ${box.w} ${box.h}`}
          preserveAspectRatio="none"
          style={{ opacity: intensity }}
        >
          <defs>
            {colors && (
              <linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor={colors[0]} />
                <stop offset="30%" stopColor={colors[1]} />
                <stop offset="50%" stopColor={mid} />
                <stop offset="70%" stopColor={colors[2]} />
                <stop offset="100%" stopColor={colors[3]} />
              </linearGradient>
            )}
            {[14, 6, CRISP_BLUR].filter((radius) => radius > 0).map(blurFilter)}
          </defs>
          {/* wide bloom bleeding inward (outer half clipped by the pill) */}
          {bloom > 0 && stroke(bloom * 2, 14, bloomStrength, band * 0.9, bloom + 16)}
          {/* tight glow, on request */}
          {glow && !bloomOnly && stroke(line * 3.2, 6, 0.8, band * 0.95, 10)}
          {/* the pen line, tip leading */}
          {!bloomOnly && stroke(line, CRISP_BLUR, 1, band, 0)}
        </svg>
      </span>

      <div className="relative">{children}</div>
    </div>
  ));
}
