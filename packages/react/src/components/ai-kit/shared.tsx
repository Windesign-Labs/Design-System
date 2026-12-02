// AI kit: chat and agent-operations blocks. The feature set was studied from
// DesignMe (MIT, github.com/bydesignme/designme-dev); names, markup and styling
// are Windesign's own. See THIRD_PARTY_NOTICES.md.
import type { ReactNode } from "react";
import { cx } from "../../utils/cx";

export type Tone = "neutral" | "accent" | "success" | "warning" | "danger";

/** Colour eases between states; hover is a light wash, never an inked edge. */
export const EASE_COLOR = "transition-[background-color,color,border-color,opacity] duration-200 ease-in-out motion-reduce:transition-none";
export const EASE_MOVE = "transition-[transform,width,height,opacity] duration-300 ease-[cubic-bezier(0.2,0.8,0.2,1)] motion-reduce:transition-none";
/** A soft wash of the text colour, so a hover shows on any surface. */
export const WASH = "hover:bg-[color-mix(in_oklch,var(--ds-color-text-primary)_5%,transparent)]";

const DOT: Record<Tone, string> = {
  neutral: "bg-icon-tertiary",
  accent: "bg-accent-600",
  success: "bg-status-success-solid",
  warning: "bg-status-warning-solid",
  danger: "bg-status-danger-solid",
};
const CHIP: Record<Tone, string> = {
  neutral: "bg-muted text-fg-secondary",
  accent: "bg-accent-600/12 text-action-tertiary-fg",
  success: "bg-status-success text-status-success-fg",
  warning: "bg-status-warning text-status-warning-fg",
  danger: "bg-status-danger text-status-danger-fg",
};

export function Dot({ tone = "neutral", pulse, className }: { tone?: Tone; pulse?: boolean; className?: string }) {
  return (
    <span aria-hidden className={cx("relative inline-flex size-2 shrink-0", className)}>
      {pulse && <span className={cx("absolute inset-0 animate-ping rounded-full opacity-60 motion-reduce:hidden", DOT[tone])} />}
      <span className={cx("relative size-2 rounded-full", DOT[tone])} />
    </span>
  );
}

export function ToneChip({ tone = "neutral", children, className }: { tone?: Tone; children: ReactNode; className?: string }) {
  return (
    <span className={cx("inline-flex max-w-full shrink-0 items-center gap-1.5 truncate rounded-chip px-1.5 py-0.5 text-caption-strong", CHIP[tone], className)}>
      {children}
    </span>
  );
}

/** A labelled block in the Cawar framed look: title row in the shell, content in the panel. */
export function Frame({
  title,
  meta,
  action,
  children,
  className,
  panelClassName,
  label,
}: {
  title?: ReactNode;
  meta?: ReactNode;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
  panelClassName?: string;
  label?: string;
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
      <div className={cx("bui-card-panel relative min-w-0 flex-1 overflow-hidden border border-line bg-surface", panelClassName)}>{children}</div>
    </section>
  );
}

export const fmtMs = (ms: number) => (ms >= 1000 ? `${(ms / 1000).toFixed(ms >= 10_000 ? 0 : 1)}s` : `${Math.round(ms)}ms`);
export const fmtUsd = (n: number) => `$${n > 0 && n < 0.01 ? n.toFixed(3) : n.toFixed(2)}`;
export const fmtTokens = (n: number) => (n >= 1000 ? `${(n / 1000).toFixed(n >= 10_000 ? 0 : 1)}k` : String(n));
