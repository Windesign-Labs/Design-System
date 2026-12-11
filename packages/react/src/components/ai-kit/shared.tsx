// AI kit: chat and agent-operations blocks. The feature set was studied from
// DesignMe (MIT, github.com/bydesignme/designme-dev); names, markup and styling
// are our own. See THIRD_PARTY_NOTICES.md.
import type { ReactNode } from "react";
import { SmoothHeight } from "../../motion/auto-size";
import { cx } from "../../utils/cx";
import type { ChipColor } from "../badges/chip";
import type { StatusDotColor } from "../status-dot/status-dot";

export type Tone = "neutral" | "accent" | "success" | "warning" | "danger";

/** Colour eases between states; hover is a light wash, never an inked edge. */
export const EASE_COLOR = "transition-[background-color,color,border-color,opacity] duration-(--ds-motion-duration-moderate) ease-in-out motion-reduce:transition-none";
export const EASE_MOVE = "transition-[transform,width,height,opacity] duration-(--ds-motion-duration-move) ease-glide motion-reduce:transition-none";
/** A soft wash of the text colour, so a hover shows on any surface. */
export const WASH = "hover:bg-[color-mix(in_oklch,var(--ds-color-text-primary)_5%,transparent)]";

/** Tones map onto the base StatusDot and Chip; the kit draws neither itself. */
export const TONE_DOT: Record<Tone, StatusDotColor> = { neutral: "gray", accent: "indigo", success: "green", warning: "yellow", danger: "red" };
export const TONE_CHIP: Record<Tone, ChipColor> = { neutral: "neutral", accent: "blue", success: "lime", warning: "yellow", danger: "rose" };

/**
 * Brings `el` into view inside its own scrolling box only. scrollIntoView would
 * also scroll the page, so a card that streams would pull the page up and down.
 */
export function revealInBox(el: HTMLElement | null, smooth = false) {
  if (!el || typeof window === "undefined") return;
  let box = el.parentElement;
  while (box && box !== document.body) {
    const { overflowY } = getComputedStyle(box);
    if ((overflowY === "auto" || overflowY === "scroll") && box.scrollHeight > box.clientHeight) break;
    box = box.parentElement;
  }
  if (!box || box === document.body) return;
  const below = el.getBoundingClientRect().bottom - box.getBoundingClientRect().bottom;
  if (below > 0) box.scrollTo({ top: box.scrollTop + below, behavior: smooth ? "smooth" : "auto" });
}

/**
 * A labelled block in the Cawar framed look: title row in the shell, content
 * in the panel. The panel eases to its content's height whenever that changes
 * (a row arrives, a warning shows, the next question is shorter), so a card
 * never jumps. `panelClassName` lays out the content inside the panel.
 */
export function Frame({
  title,
  meta,
  action,
  children,
  className,
  panelClassName,
  label,
  toolbar,
}: {
  title?: ReactNode;
  meta?: ReactNode;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
  panelClassName?: string;
  label?: string;
  /** Filters or legends: a row in the shell, under the title. */
  toolbar?: ReactNode;
}) {
  return (
    <section aria-label={label} className={cx("bui-card-framed flex min-w-0 flex-col overflow-hidden border border-line bg-muted p-1 text-fg shadow-raised", className)}>
      {(title || action) && (
        <header className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-2 px-3 pt-2 pb-2.5">
          {/* min-w-32: on a narrow card the action wraps below instead of squeezing the title to "R…". */}
          <div className="flex min-w-32 flex-1 flex-col">
            {title && <h3 className="truncate text-body-md-strong text-fg">{title}</h3>}
            {meta && <p className="truncate text-caption text-fg-tertiary">{meta}</p>}
          </div>
          {action}
        </header>
      )}
      {toolbar && <div className="flex min-w-0 items-center gap-2 overflow-x-auto px-2 pb-2">{toolbar}</div>}
      <FramePanel className={panelClassName}>{children}</FramePanel>
    </section>
  );
}

/** The white panel of a Frame: its edge eases to the content's height. */
function FramePanel({ className, children }: { className?: string; children: ReactNode }) {
  // A panel whose content floats out of it (an editing bar above a line) keeps it visible at rest.
  const visible = /\boverflow-visible\b/.test(className ?? "");
  return (
    <SmoothHeight className={cx("bui-card-panel relative min-w-0 flex-1 overflow-hidden border border-line bg-surface", visible && "overflow-visible")} innerClassName={cx("relative min-w-0", className)}>
      {children}
    </SmoothHeight>
  );
}

export const fmtMs = (ms: number) => (ms >= 1000 ? `${(ms / 1000).toFixed(ms >= 10_000 ? 0 : 1)}s` : `${Math.round(ms)}ms`);
export const fmtUsd = (n: number) => `$${n > 0 && n < 0.01 ? n.toFixed(3) : n.toFixed(2)}`;
export const fmtTokens = (n: number) => (n >= 1000 ? `${(n / 1000).toFixed(n >= 10_000 ? 0 : 1)}k` : String(n));
