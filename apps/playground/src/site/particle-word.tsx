import { useEffect, useRef, useState } from "react";
import { cx, duration } from "@agenticuix/react";

/**
 * A phrase that cycles through `words`, each one arriving as a swarm of
 * particles. The old phrase bursts into dots, the dots fly on curved paths and
 * settle into the shape of the next phrase, and then the real text fades in
 * over them, so what stays on screen is crisp, selectable type. The dots take
 * the accent and the chart series colours, the same in light and dark.
 *
 * The visible phrase is decoration (aria-hidden): put the full sentence in the
 * heading for assistive tech. Under reduced motion the phrases cross-fade with
 * no particles. Nothing animates while the phrase is off screen or the tab is
 * hidden.
 */

type Dot = { x: number; y: number; fx: number; fy: number; cx: number; cy: number; tx: number; ty: number; delay: number; colour: number; size: number };

const COLOURS = ["--ds-color-accent-600", "--ds-color-accent-500", "--ds-color-chart-1", "--ds-color-chart-2", "--ds-color-chart-3", "--ds-color-chart-5", "--ds-color-chart-6"];
const GATHER = 1300; // ms for the swarm to settle
const STAGGER = 320; // the last dot leaves this much later than the first
const HOLD = 2600; // ms the crisp phrase stays
const BLEED = 48; // px of canvas around the phrase, so the burst isn't cut
const MAX_DOTS = 2600;

const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);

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
  return pts;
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
  // "dots": the swarm is on screen and the text is hidden; "text": the crisp phrase shows.
  const [phase, setPhase] = useState<"dots" | "text">("dots");
  const [still, setStill] = useState(false);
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

  // Reduced motion: a plain cross-fade every few seconds.
  useEffect(() => {
    if (!still) return;
    setPhase("text");
    const id = window.setInterval(() => {
      if (visible.current && !document.hidden) setIndex((i) => (i + 1) % words.length);
    }, HOLD + GATHER);
    return () => window.clearInterval(id);
  }, [still, words.length]);

  // The swarm for the current phrase, then the hold, then on to the next one.
  useEffect(() => {
    if (still) return;
    const el = word.current;
    const cv = canvas.current;
    if (!el || !cv) return;
    let raf = 0;
    let timer = 0;
    let cancelled = false;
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

      const targets = shuffle(sample(el, words[index]!, w, h)).map(([x, y]) => [x + BLEED, y + BLEED] as const);
      const old = dots.current.list;
      // The phrase is centred, so a wider or narrower one moves the canvas: shift the old dots to match.
      const shift = old.length ? (W - dots.current.W) / 2 : 0;
      const next: Dot[] = targets.map(([tx, ty], i) => {
        const from = old.length ? old[i % old.length]! : null;
        // A first phrase gathers from anywhere on the canvas; later ones burst out of the last phrase.
        const fx = from ? from.tx + shift : Math.random() * W;
        const fy = from ? from.ty : Math.random() * H;
        const a = Math.random() * Math.PI * 2;
        const r = 30 + Math.random() * (from ? 110 : 60);
        return {
          x: fx, y: fy, fx, fy,
          cx: (fx + tx) / 2 + Math.cos(a) * r,
          cy: (fy + ty) / 2 + Math.sin(a) * r,
          tx, ty,
          delay: Math.random() * STAGGER,
          colour: Math.random() < 0.55 ? 0 : 1 + Math.floor(Math.random() * (palette.length - 1)),
          size: 1.3 + Math.random() * 1.1,
        };
      });
      dots.current = { list: next, W };
      setPhase("dots");
      const start = performance.now();
      const frame = (now: number) => {
        if (cancelled) return;
        const t0 = now - start;
        ctx.clearRect(0, 0, W, H);
        let settled = true;
        for (const d of next) {
          const raw = Math.min(1, Math.max(0, (t0 - d.delay) / GATHER));
          if (raw < 1) settled = false;
          const t = easeOut(raw);
          const u = 1 - t;
          // A quadratic curve from where the dot was, out past a control point, into its place.
          d.x = u * u * d.fx + 2 * u * t * d.cx + t * t * d.tx;
          d.y = u * u * d.fy + 2 * u * t * d.cy + t * t * d.ty;
          ctx.globalAlpha = 0.35 + 0.65 * t;
          ctx.fillStyle = palette[d.colour]!;
          ctx.fillRect(d.x, d.y, d.size, d.size);
        }
        ctx.globalAlpha = 1;
        if (!settled) {
          raf = requestAnimationFrame(frame);
          return;
        }
        // Settled: the crisp phrase fades in over the dots, holds, then the next one starts.
        setPhase("text");
        timer = window.setTimeout(() => {
          if (cancelled) return;
          setPhase("dots");
          timer = window.setTimeout(() => setIndex((i) => (i + 1) % words.length), duration.base * 1000);
        }, HOLD);
      };
      raf = requestAnimationFrame(frame);
    };
    // Wait for the web font, so the dots take the shape of the real type.
    void document.fonts.ready.then(run);
    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      window.clearTimeout(timer);
    };
  }, [index, still, words]);

  const fade = "transition-opacity duration-(--ds-motion-duration-base) ease-out";
  return (
    <span aria-hidden className={cx("relative inline-block whitespace-nowrap", className)}>
      <span ref={word} className={cx(fade, phase === "text" ? "opacity-100" : "opacity-0")}>
        {words[index]}
      </span>
      {!still && (
        <canvas
          ref={canvas}
          className={cx("pointer-events-none absolute", fade, phase === "dots" ? "opacity-100" : "opacity-0")}
          style={{ left: -BLEED, top: -BLEED }}
        />
      )}
    </span>
  );
}
