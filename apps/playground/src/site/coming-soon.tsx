import { useLayoutEffect, useRef, useState } from "react";
import type { CSSProperties, ReactNode } from "react";
import { AnimatedTick, ArrowRightIcon, Button, Card, CardPanel, Chip, CopiedTick, Marquee, cx } from "@agenticuix/react";
import { findEntry } from "../showcase/catalog";
import { InPreview } from "../showcase/fit-preview";
import { AGENTS } from "./agent-mascots";
import { AgenticLogo } from "./logo";
import { ThemeToggle } from "./site-header";
import { INTEREST_API, SOON_HEADLINE, SOON_LEAD } from "./soon-content";

/**
 * The coming-soon page at the home route: one screen, no scrolling. The
 * agentic_DS mark, what it is in two lines, and one action. Real components
 * from the library drift around it, so the page shows the product instead of
 * describing it. Three explorations share the copy and the pieces.
 */

export type ComingSoonVariant = "orbit" | "agent" | "wordmark";

const HEADLINE = SOON_HEADLINE;
const LEAD = SOON_LEAD;

/* Decorative drift: slow, eased, and still for reduced motion (marketing page only, principle M2). */
const FLOAT_CSS = `
.cs-float{animation:cs-drift var(--dur,9s) var(--ds-motion-easing-standard) infinite alternate;animation-delay:var(--d,0s)}
@keyframes cs-drift{from{translate:0 0;rotate:var(--r0,-2deg)}to{translate:var(--dx,6px) var(--dy,-14px);rotate:var(--r1,2deg)}}
.cs-rise{animation:cs-rise var(--ds-motion-duration-slow) var(--ds-motion-easing-enter) both;animation-delay:var(--d,0s)}
@keyframes cs-rise{from{opacity:0;translate:0 12px;filter:blur(4px)}to{opacity:1;translate:0 0;filter:blur(0)}}
@media (prefers-reduced-motion:reduce){.cs-float,.cs-rise{animation:none}}
`;

/** Draws a preview at its own width, then scales it into the tile. */
function Scaled({ children, w = "w-72", h = "h-52" }: { children: ReactNode; w?: string; h?: string }) {
  const box = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  useLayoutEffect(() => {
    const outer = box.current;
    const inner = content.current;
    if (!outer || !inner) return;
    const measure = () => setScale(Math.min(1, outer.clientWidth / Math.max(1, inner.offsetWidth), outer.clientHeight / Math.max(1, inner.offsetHeight)));
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(outer);
    return () => observer.disconnect();
  }, []);
  return (
    <div ref={box} className="flex size-full items-center justify-center overflow-hidden">
      <div ref={content} className={cx("flex shrink-0 items-center justify-center", w, h)} style={{ scale }}>
        <InPreview.Provider value>{children}</InPreview.Provider>
      </div>
    </div>
  );
}

/** One live component as scenery: a small framed card that can't be focused. */
function Tile({ slug, className, panel = "h-36" }: { slug: string; className?: string; panel?: string }) {
  const entry = findEntry(slug);
  if (!entry) return null;
  return (
    <Card variant="framed" className={cx("w-full", className)}>
      <p className="truncate px-3 py-1.5 text-caption text-fg-secondary">{entry.name}</p>
      <CardPanel className={cx("flex flex-none items-center justify-center overflow-hidden p-2", panel)}>
        <Scaled>{entry.preview()}</Scaled>
      </CardPanel>
    </Card>
  );
}

function Floating({ children, className, style }: { children: ReactNode; className?: string; style?: CSSProperties }) {
  return (
    <div className={cx("cs-float absolute", className)} style={style}>
      {children}
    </div>
  );
}

const vars = (v: Record<string, string>) => v as CSSProperties;

const DONE_KEY = "ds-interest";

type InterestState = "idle" | "sending" | "done" | "error";

function storedDone() {
  try {
    return localStorage.getItem(DONE_KEY) === "1";
  } catch {
    return false;
  }
}

/**
 * The one action: a press is counted by the licence server, with no email and
 * no personal data. Success shows only once the server confirmed it (K5); a
 * browser that already pressed keeps the thank-you, and another press counts
 * as a repeat.
 */
function Cta({ className }: { className?: string }) {
  const [state, setState] = useState<InterestState>(() => (storedDone() ? "done" : "idle"));
  const [fresh, setFresh] = useState(false);
  const press = async () => {
    const repeat = state === "done";
    if (!repeat) setState("sending");
    try {
      const res = await fetch(INTEREST_API, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ repeat }) });
      if (!res.ok) throw new Error(String(res.status));
      try {
        localStorage.setItem(DONE_KEY, "1");
      } catch {
        // Storage can be unavailable; the press still counted.
      }
      if (!repeat) setFresh(true);
      setState("done");
    } catch {
      if (!repeat) setState("error");
    }
  };
  const done = state === "done";
  return (
    <div className={cx("flex flex-col items-center gap-2 max-lg:items-center", className)}>
      <Button
        variant={done ? "secondary" : "primary"}
        size="md"
        isPending={state === "sending"}
        leadingIcon={done ? (fresh ? CopiedTick : StillTick) : undefined}
        trailingIcon={done ? undefined : ArrowRightIcon}
        onPress={press}
      >
        {done ? "You’re on the list" : "Register your interest"}
      </Button>
      <p aria-live="polite" className="min-h-5 text-body-sm text-fg-tertiary">
        {done ? "Thank you. We’ll show it here first." : state === "error" ? "That didn’t go through. Please try again." : "One click, no email needed."}
      </p>
    </div>
  );
}

function StillTick({ className }: { className?: string }) {
  return <AnimatedTick still className={className} />;
}

function SoonChip() {
  return (
    <Chip variant="caption" color="blue">
      Coming soon
    </Chip>
  );
}

function Corner() {
  return (
    <div className="absolute top-4 right-4 z-10 sm:top-6 sm:right-6">
      <ThemeToggle />
    </div>
  );
}

function SmallPrint({ className }: { className?: string }) {
  return <p className={cx("text-caption text-fg-tertiary", className)}>© 2026 agentic_DS · hello@agenticds.dev</p>;
}

/* ── A. Orbit: the pitch in one card, the library drifting around it ─────── */

const ORBIT: { slug: string; pos: string; v: Record<string, string>; phone?: boolean }[] = [
  { slug: "agent-thinking", pos: "left-[4%] top-[8%] w-60", v: { "--d": "-1s", "--r0": "-4deg", "--r1": "-1deg" }, phone: true },
  { slug: "donut-chart", pos: "left-[2%] top-[42%] w-56", v: { "--d": "-3s", "--dur": "11s" } },
  { slug: "task-list", pos: "left-[8%] bottom-[6%] w-64", v: { "--d": "-5s", "--r0": "1deg", "--r1": "4deg" } },
  { slug: "toast", pos: "left-[26%] top-[3%] w-56 max-xl:hidden", v: { "--d": "-2s", "--dur": "10s" } },
  { slug: "switch-card", pos: "right-[26%] bottom-[3%] w-56 max-xl:hidden", v: { "--d": "-6s" } },
  { slug: "segmented-control", pos: "right-[4%] top-[7%] w-60", v: { "--d": "-4s", "--r0": "3deg", "--r1": "0deg" }, phone: true },
  { slug: "progress-circle", pos: "right-[2%] top-[40%] w-52", v: { "--d": "-7s", "--dur": "12s" } },
  { slug: "revenue-chart", pos: "right-[7%] bottom-[7%] w-64", v: { "--d": "-2.5s", "--r0": "-3deg", "--r1": "1deg" } },
];

function Orbit() {
  return (
    <div className="relative isolate flex h-dvh items-center justify-center overflow-hidden px-5">
      <div inert aria-hidden className="absolute inset-0 -z-10">
        <div className="dot-backdrop opacity-60" />
        {ORBIT.map((t) => (
          <Floating key={t.slug} className={cx(t.pos, t.phone ? "max-sm:w-40" : "max-sm:hidden")} style={vars(t.v)}>
            <Tile slug={t.slug} panel="h-32 max-sm:h-24" />
          </Floating>
        ))}
        <div className="absolute inset-0 bg-radial from-canvas from-25% via-canvas/70 via-45% to-transparent to-75%" />
      </div>
      <Corner />
      <Card variant="framed" className="cs-rise w-full max-w-xl shadow-overlay">
        <div className="flex items-center justify-between px-4 py-2.5">
          <AgenticLogo title="agentic_DS" className="h-4" />
          <SoonChip />
        </div>
        <CardPanel className="flex flex-col items-center gap-5 px-6 py-10 text-center sm:px-10 sm:py-12">
          <h1 className="text-display-sm font-semibold tracking-tight text-balance text-fg sm:text-display-md">{HEADLINE}</h1>
          <p className="max-w-md text-body-md text-pretty text-fg-secondary sm:text-body-lg">{LEAD}</p>
          <Cta />
          <ul aria-label="The agent team" className="mt-2 flex items-end gap-1">
            {AGENTS.map((a, i) => (
              <li key={a.name} title={`${a.name}, ${a.role}`}>
                <img src={`/agents/${a.model}.webp`} alt="" width={320} height={320} className="cs-float size-10 object-contain sm:size-12" style={vars({ "--d": `${i * -0.7}s`, "--dur": "3s", "--dy": "-4px", "--dx": "0px" })} />
              </li>
            ))}
          </ul>
        </CardPanel>
      </Card>
      <SmallPrint className="absolute bottom-4 left-1/2 -translate-x-1/2 whitespace-nowrap max-sm:hidden" />
    </div>
  );
}

/* ── B. Agent at work: the pitch on the canvas, an agent assembling a screen ─ */

const BUILD = ["stat-card", "line-chart", "segmented-control", "notification"];
const STEPS = ["Read the brief and the design tokens", "Picked 4 components from agentic_DS", "Laid out the screen in the framed card style", "Checked contrast and motion in light and dark"];

function AgentBuild() {
  return (
    <div className="relative isolate flex h-dvh flex-col overflow-hidden">
      <div aria-hidden className="dot-backdrop -z-10 opacity-60" />
      <Corner />
      <header className="px-5 pt-5 sm:px-10 sm:pt-8">
        <AgenticLogo title="agentic_DS" className="h-5" />
      </header>
      <main className="mx-auto grid w-full max-w-6xl flex-1 items-center gap-8 px-5 sm:px-10 lg:grid-cols-[1fr_1.05fr] lg:gap-14">
        <div className="cs-rise flex flex-col items-start gap-5 max-lg:items-center max-lg:text-center">
          <SoonChip />
          <h1 className="text-display-sm font-semibold tracking-tight text-balance text-fg sm:text-display-lg">{HEADLINE}</h1>
          <p className="max-w-lg text-body-md text-pretty text-fg-secondary sm:text-body-lg">{LEAD}</p>
          <Cta />
        </div>
        <div inert aria-hidden className="relative max-lg:hidden">
          <Card variant="framed" className="cs-rise shadow-overlay" style={vars({ "--d": "120ms" })}>
            <div className="flex items-center gap-2 px-4 py-2.5">
              <img src="/agents/designer.webp" alt="" className="size-7 object-contain" />
              <p className="truncate text-body-sm text-fg-secondary">
                <span className="text-fg">Product designer</span> · “Make me a sales overview”
              </p>
            </div>
            <CardPanel className="grid grid-cols-2 gap-3 p-3">
              {BUILD.map((slug, i) => (
                <div key={slug} className="cs-rise" style={vars({ "--d": `${300 + i * 220}ms` })}>
                  <Tile slug={slug} panel="h-28" />
                </div>
              ))}
            </CardPanel>
            <ol className="flex flex-col gap-1.5 px-4 pt-3 pb-4">
              {STEPS.map((s, i) => (
                <li key={s} className="cs-rise flex items-center gap-2 text-body-sm text-fg-secondary" style={vars({ "--d": `${1200 + i * 260}ms` })}>
                  <span className="size-1.5 shrink-0 rounded-full bg-status-success-solid" />
                  {s}
                </li>
              ))}
            </ol>
          </Card>
          <Floating className="-top-8 -right-6 w-48" style={vars({ "--d": "-2s" })}>
            <Tile slug="toast" panel="h-20" />
          </Floating>
        </div>
        <div inert aria-hidden className="relative h-40 lg:hidden">
          <Floating className="left-0 top-0 w-44" style={vars({ "--d": "-1s" })}>
            <Tile slug="agent-thinking" panel="h-20" />
          </Floating>
          <Floating className="right-0 top-6 w-40" style={vars({ "--d": "-4s" })}>
            <Tile slug="segmented-control" panel="h-20" />
          </Floating>
        </div>
      </main>
      <footer className="px-5 pb-5 sm:px-10 sm:pb-8">
        <SmallPrint />
      </footer>
    </div>
  );
}

/* ── C. Wordmark: the mark big on the canvas, the library streaming past ─── */

const ROW_TOP = ["button", "toast", "donut-chart", "switch-card", "agent-thinking", "rating", "calendar", "progress-circle"];
const ROW_BOTTOM = ["task-list", "segmented-control", "line-chart", "notification", "input-otp", "activity-rings", "select", "agent-progress"];

function Row({ slugs, reverse }: { slugs: string[]; reverse?: boolean }) {
  return (
    <Marquee reverse={reverse} pauseOnHover={false} gap={4} speed={reverse ? 9 : 7} className="w-full mask-x-from-80% mask-x-to-100%">
      {slugs.map((s) => (
        <div key={s} className="w-56 shrink-0 max-sm:w-40">
          <Tile slug={s} panel="h-28 max-sm:h-20" />
        </div>
      ))}
    </Marquee>
  );
}

function Wordmark() {
  return (
    <div className="relative isolate flex h-dvh flex-col justify-between overflow-hidden py-6 sm:py-8">
      <Corner />
      <div inert aria-hidden className="opacity-70 mask-b-from-40%">
        <Row slugs={ROW_TOP} />
      </div>
      <main className="flex flex-col items-center gap-5 px-5 text-center sm:gap-6">
        <SoonChip />
        <h1 className="cs-rise w-full max-w-4xl">
          <AgenticLogo title="agentic_DS" className="h-auto w-full" />
        </h1>
        <p className="max-w-2xl text-title-md text-balance text-fg sm:text-title-lg">{HEADLINE}.</p>
        <p className="max-w-xl text-body-md text-pretty text-fg-secondary">{LEAD}</p>
        <Cta />
      </main>
      <div inert aria-hidden className="opacity-70 mask-t-from-40%">
        <Row slugs={ROW_BOTTOM} reverse />
      </div>
    </div>
  );
}

export function ComingSoonPage({ variant = "orbit" }: { variant?: ComingSoonVariant }) {
  return (
    <div className="bg-canvas text-fg">
      <style>{FLOAT_CSS}</style>
      {variant === "agent" ? <AgentBuild /> : variant === "wordmark" ? <Wordmark /> : <Orbit />}
    </div>
  );
}
