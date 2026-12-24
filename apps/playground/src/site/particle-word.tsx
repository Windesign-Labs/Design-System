import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { cx } from "@agenticuix/react";

/**
 * A phrase that cycles through `words`, each one arriving as a swarm of fine
 * particles. The old phrase loosens into dots, the dots drift on curved paths
 * and gather into the shape of the next phrase, and as they arrive the real
 * text comes into focus underneath them (it fades in while its blur clears)
 * and the dots fade away. The swarm and the type overlap for a moment, so the
 * phrase forms without a swap. In flight the dots take the accent and the
 * chart series colours; arriving, they take the colour of the type.
 *
 * The visible phrase is decoration (aria-hidden): put the full sentence in the
 * heading for assistive tech. Under reduced motion the phrases cross-fade with
 * no particles. Nothing animates while the phrase is off screen or the tab is
 * hidden.
 */

type Dot = { fx: number; fy: number; cx: number; cy: number; tx: number; ty: number; delay: number; colour: number; r: number; fromText: boolean };

const COLOURS = ["--ds-color-accent-600", "--ds-color-accent-500", "--ds-color-chart-1", "--ds-color-chart-2", "--ds-color-chart-3", "--ds-color-chart-5", "--ds-color-chart-6"];
const TRAVEL = 1400; // ms for one dot to travel
const STAGGER = 500; // the last dot leaves this much later than the first
const FOCUS = 600; // ms for the type to come into focus as the swarm arrives
const LOOSEN = 450; // ms for the type to dissolve back into dots
const HOLD = 2600; // ms the crisp phrase stays
const BLUR = 6; // px of blur on the type while it is still dots
const BLEED = 48; // px of canvas around the phrase, so the swarm isn't cut
const MAX_DOTS = 3600;

const clamp = (t: number) => Math.min(1, Math.max(0, t));
/** Slow out of the old phrase, slow into the new one: nothing starts or lands with a jolt. */
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const smooth = (a: number, b: number, x: number) => {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};

/** The points that make up `text`, drawn the way the browser lays out `el`'s text. */
function sample(el: HTMLElement, text: string, w: number, h: number) {
  const style = getComputedStyle(el);
  const c = document.createElement("canvas");
  c.width = Math.ceil(w);
  c.height = Math.ceil(h);
  const ctx = c.getContext("2d", { willReadFrequently: true })!;
  ctx.font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
  if ("letterSpacing" in ctx) (ctx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = style.letterSpacing === "normal" ? "0px" : style.letterSpacing;
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";
  const m = ctx.measureText(text);
  // Where the browser puts the baseline in a one-line box: half the leading, then the ascent.
  const baseline = (h - (m.fontBoundingBoxAscent + m.fontBoundingBoxDescent)) / 2 + m.fontBoundingBoxAscent;
  ctx.fillStyle = "#000";
  // A canvas can't be told the font's optical size, so its text can come out a little wider or
  // narrower than the heading's. Fit it to the real width, so every dot lands on its letter.
  const fit = m.width > 0 ? w / m.width : 1;
  if (Math.abs(fit - 1) > 0.004) {
    ctx.translate(w / 2, 0);
    ctx.scale(fit, 1);
    ctx.translate(-w / 2, 0);
  }
  ctx.fillText(text, w / 2, baseline);
  const data = ctx.getImageData(0, 0, c.width, c.height).data;
  const fontPx = parseFloat(style.fontSize) || 48;
  let step = Math.max(2, Math.round(fontPx / 22));
  let pts: [number, number][] = [];
  for (;;) {
    pts = [];
    for (let y = 0; y < c.height; y += step)
      for (let x = 0; x < c.width; x += step) if (data[(y * c.width + x) * 4 + 3]! > 140) pts.push([x, y]);
    if (pts.length <= MAX_DOTS) break;
    step += 1;
  }
  return { pts, step };
}

function shuffle<T>(a: T[]) {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a;
}

export function ParticleWord({ words, className }: { words: string[]; className?: string }) {
  const [index, setIndex] = useState(0);
  const [still, setStill] = useState(false);
  const [slot, setSlot] = useState<{ width: number; shrinking: boolean }>();
  const word = useRef<HTMLSpanElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const dots = useRef<{ list: Dot[]; W: number }>({ list: [], W: 0 });
  const visible = useRef(true);

  useEffect(() => {
    setStill(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    const el = word.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => (visible.current = !!e?.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // The phrase's own width. The space it takes eases to it, so words beside the phrase
  // ("for …") glide to their new place when a longer or shorter phrase arrives. For a
  // shorter one they wait until the old dots have left the place they move into.
  useLayoutEffect(() => {
    const el = word.current;
    if (!el) return;
    const measure = () =>
      setSlot((was) => {
        const width = el.offsetWidth;
        return was?.width === width ? was : { width, shrinking: !!was && width < was.width };
      });
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [index, still]);

  // Reduced motion: a plain cross-fade every few seconds.
  useEffect(() => {
    if (!still) return;
    const el = word.current;
    if (el) {
      el.style.opacity = "";
      el.style.filter = "";
    }
    const id = window.setInterval(() => {
      if (visible.current && !document.hidden) setIndex((i) => (i + 1) % words.length);
    }, HOLD + TRAVEL);
    return () => window.clearInterval(id);
  }, [still, words.length]);

  // The swarm for the current phrase, the hold, the phrase loosening, then on to the next one.
  useEffect(() => {
    if (still) return;
    const el = word.current;
    const cv = canvas.current;
    if (!el || !cv) return;
    let raf = 0;
    let timer = 0;
    let cancelled = false;
    /** How much of the type shows: 0 is all dots (hidden and blurred), 1 is crisp. */
    const showType = (p: number) => {
      el.style.opacity = String(p);
      el.style.filter = p >= 1 ? "" : `blur(${((1 - p) * BLUR).toFixed(2)}px)`;
    };
    const run = () => {
      if (cancelled) return;
      if (!visible.current || document.hidden) {
        timer = window.setTimeout(run, 400);
        return;
      }
      const w = el.offsetWidth;
      const h = el.offsetHeight;
      const W = w + BLEED * 2;
      const H = h + BLEED * 2;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      cv.width = Math.round(W * dpr);
      cv.height = Math.round(H * dpr);
      cv.style.width = `${W}px`;
      cv.style.height = `${H}px`;
      const ctx = cv.getContext("2d")!;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const style = getComputedStyle(document.documentElement);
      const palette = COLOURS.map((name) => style.getPropertyValue(name).trim() || "currentColor");
      // The colour of the type itself: a dot takes it as it arrives.
      const ink = getComputedStyle(el).color;
      const sampled = sample(el, words[index]!, w, h);
      const landed = sampled.step * 0.42; // radius of a dot at rest: fine, with a little air between dots
      const half = sampled.step / 2;
      const targets = shuffle(sampled.pts).map(([x, y]) => [x + BLEED + half, y + BLEED + half] as const);
      const old = dots.current.list;
      // The phrase is centred, so a wider or narrower one moves the canvas: shift the old dots to match.
      const shift = old.length ? (W - dots.current.W) / 2 : 0;
      const next: Dot[] = targets.map(([tx, ty], i) => {
        const from = old.length ? old[i % old.length]! : null;
        // A first phrase gathers from anywhere on the canvas; later ones leave the last phrase.
        const fx = from ? from.tx + shift : Math.random() * W;
        const fy = from ? from.ty : Math.random() * H;
        const a = Math.random() * Math.PI * 2;
        const r = 16 + Math.random() * (from ? 64 : 44);
        return {
          fx, fy,
          cx: (fx + tx) / 2 + Math.cos(a) * r,
          cy: (fy + ty) / 2 + Math.sin(a) * r,
          tx, ty,
          delay: Math.random() * STAGGER,
          colour: Math.random() < 0.55 ? 0 : 1 + Math.floor(Math.random() * (palette.length - 1)),
          r: landed * (0.7 + Math.random() * 0.5),
          fromText: !!from,
        };
      });
      dots.current = { list: next, W };
      showType(0);

      const dot = (x: number, y: number, r: number) => {
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      };
      const arrived = TRAVEL + STAGGER; // every dot is in place
      const start = performance.now();
      const gather = (now: number) => {
        if (cancelled) return;
        const t0 = now - start;
        // The type comes into focus as the last dots arrive, and the swarm fades once it is there.
        const type = smooth(arrived - FOCUS * 0.7, arrived + FOCUS * 0.3, t0);
        const swarm = 1 - smooth(arrived - FOCUS * 0.2, arrived + FOCUS * 0.6, t0);
        showType(type);
        ctx.clearRect(0, 0, W, H);
        for (const d of next) {
          const raw = clamp((t0 - d.delay) / TRAVEL);
          const t = easeInOut(raw);
          const u = 1 - t;
          // A quadratic curve from where the dot was, out past a control point, into its place.
          const x = u * u * d.fx + 2 * u * t * d.cx + t * t * d.tx;
          const y = u * u * d.fy + 2 * u * t * d.cy + t * t * d.ty;
          // 1 while the dot is part of a phrase (the type's colour), 0 while it flies free.
          const arriving = smooth(0.6, 1, raw);
          const k = d.fromText ? Math.max(arriving, 1 - smooth(0, 0.3, raw)) : arriving;
          const r = d.r + (landed - d.r) * k;
          const alpha = swarm * (d.fromText ? 1 : smooth(0, 0.25, raw));
          if (k < 1) {
            ctx.globalAlpha = alpha * (1 - k);
            ctx.fillStyle = palette[d.colour]!;
            dot(x, y, r);
          }
          if (k > 0) {
            ctx.globalAlpha = alpha * k;
            ctx.fillStyle = ink;
            dot(x, y, r);
          }
        }
        ctx.globalAlpha = 1;
        if (t0 < arrived + FOCUS * 0.6) {
          raf = requestAnimationFrame(gather);
          return;
        }
        ctx.clearRect(0, 0, W, H);
        showType(1);
        timer = window.setTimeout(() => {
          if (cancelled) return;
          // The hold is over: the type dissolves into its dots, which the next phrase then takes.
          const from = performance.now();
          const loosen = (at: number) => {
            if (cancelled) return;
            const q = smooth(0, LOOSEN, at - from);
            showType(1 - q);
            ctx.clearRect(0, 0, W, H);
            ctx.globalAlpha = q;
            ctx.fillStyle = ink;
            for (const d of next) dot(d.tx, d.ty, landed);
            ctx.globalAlpha = 1;
            if (q < 1) raf = requestAnimationFrame(loosen);
            else setIndex((i) => (i + 1) % words.length);
          };
          raf = requestAnimationFrame(loosen);
        }, HOLD);
      };
      raf = requestAnimationFrame(gather);
    };
    // Wait for the web font, so the dots take the shape of the real type.
    void document.fonts.ready.then(run);
    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      window.clearTimeout(timer);
    };
  }, [index, still, words]);

  return (
    <span
      aria-hidden
      style={slot && { width: slot.width }}
      data-shrinking={slot?.shrinking || undefined}
      className={cx(
        "inline-flex justify-center whitespace-nowrap transition-[width] duration-(--ds-motion-duration-reveal) ease-glide data-[shrinking]:delay-(--ds-motion-duration-hold) motion-reduce:transition-none",
        className,
      )}
    >
      {/* The phrase stays centred in the space while that eases, and the swarm is drawn around the phrase itself. */}
      <span className="relative inline-block shrink-0">
        {/* Animated, the type starts hidden and the loop above shows it; still, it simply cross-fades. */}
        <span
          ref={word}
          key={still ? index : "word"}
          className={cx("inline-block will-change-[opacity,filter]", still ? "animate-reveal opacity-100" : "opacity-0")}
        >
          {words[index]}
        </span>
        {!still && <canvas ref={canvas} className="pointer-events-none absolute" style={{ left: -BLEED, top: -BLEED }} />}
      </span>
    </span>
  );
}
