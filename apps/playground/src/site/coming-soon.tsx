import { useLayoutEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { AnimatedTick, ArrowRightIcon, Button, Card, CardPanel, Chip, CopiedTick, Marquee, cx } from "@agenticuix/react";
import { findEntry } from "../showcase/catalog";
import { InPreview } from "../showcase/fit-preview";
import { AgenticLogo } from "./logo";
import { ThemeToggle } from "./site-header";
import { INTEREST_API, SOON_HEADLINE, SOON_LEAD } from "./soon-content";

/**
 * The coming-soon page at the home route: one screen, no scrolling. The
 * agentic_DS mark, what it is in two lines, and one action. Real components
 * from the library drift around it, so the page shows the product instead of
 * describing it: the mark large in the middle, two rows of components
 * streaming past in opposite directions above and below it.
 */

const HEADLINE = SOON_HEADLINE;
const LEAD = SOON_LEAD;

/* Decorative drift: slow, eased, and still for reduced motion (marketing page only, principle M2). */
const FLOAT_CSS = `
.cs-rise{animation:cs-rise var(--ds-motion-duration-slow) var(--ds-motion-easing-enter) both;animation-delay:var(--d,0s)}
@keyframes cs-rise{from{opacity:0;translate:0 12px;filter:blur(4px)}to{opacity:1;translate:0 0;filter:blur(0)}}
@media (prefers-reduced-motion:reduce){.cs-rise{animation:none}}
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

export function ComingSoonPage() {
  return (
    <div className="bg-canvas text-fg">
      <style>{FLOAT_CSS}</style>
      <Wordmark />
    </div>
  );
}
