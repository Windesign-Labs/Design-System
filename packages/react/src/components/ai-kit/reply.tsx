"use client";
// Chat blocks: what sits under and around an assistant reply.
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import {
  RiArrowLeftSLine, RiArrowRightSLine, RiCheckLine, RiFileCopyLine, RiMore2Line, RiRefreshLine, RiThumbDownFill,
  RiThumbDownLine, RiThumbUpFill, RiThumbUpLine, RiVolumeUpLine, RiStopFill, RiArrowDownSLine, RiArrowRightUpLine,
} from "@remixicon/react";
import { Button } from "../button/button";
import { IconButton } from "../buttons/icon-button";
import { cx } from "../../utils/cx";
import { EASE_COLOR, EASE_MOVE, Frame, WASH } from "./shared";

/* ------------------------------------------------------------ ReplyActions */

export type ReplyRating = "up" | "down" | null;

export interface ReplyActionsProps {
  /** The reply text, copied by the copy button. */
  text: string;
  onRegenerate?: () => void;
  onRate?: (rating: ReplyRating) => void;
  /** Called with true when read-aloud starts and false when it stops. */
  onSpeak?: (speaking: boolean) => void;
  onMore?: () => void;
  className?: string;
}

/**
 * ReplyActions: copy, regenerate, rate and read aloud, in one quiet row under
 * an answer. Every button is a ghost icon button, so the row disappears into
 * the reply until a pointer finds it.
 */
export function ReplyActions({ text, onRegenerate, onRate, onSpeak, onMore, className }: ReplyActionsProps) {
  const [copied, setCopied] = useState(false);
  const [rating, setRating] = useState<ReplyRating>(null);
  const [speaking, setSpeaking] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const copy = async () => {
    try { await navigator.clipboard?.writeText(text); } catch { /* clipboard may be blocked */ }
    setCopied(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopied(false), 1600);
  };
  const rate = (r: Exclude<ReplyRating, null>) => {
    const next = rating === r ? null : r;
    setRating(next);
    onRate?.(next);
  };
  const speak = () => {
    const next = !speaking;
    setSpeaking(next);
    onSpeak?.(next);
  };
  return (
    <div role="toolbar" aria-label="Reply actions" className={cx("flex items-center gap-0.5", className)}>
      <IconButton variant="ghost" size="sm" icon={copied ? RiCheckLine : RiFileCopyLine} aria-label={copied ? "Copied" : "Copy"} onClick={copy} className={copied ? "text-status-success-fg" : undefined} />
      {onRegenerate && <IconButton variant="ghost" size="sm" icon={RiRefreshLine} aria-label="Regenerate" onClick={onRegenerate} />}
      <IconButton variant="ghost" size="sm" icon={rating === "up" ? RiThumbUpFill : RiThumbUpLine} aria-label="Good reply" aria-pressed={rating === "up"} onClick={() => rate("up")} className={rating === "up" ? "text-action-tertiary-fg" : undefined} />
      <IconButton variant="ghost" size="sm" icon={rating === "down" ? RiThumbDownFill : RiThumbDownLine} aria-label="Bad reply" aria-pressed={rating === "down"} onClick={() => rate("down")} className={rating === "down" ? "text-action-tertiary-fg" : undefined} />
      <IconButton variant="ghost" size="sm" icon={speaking ? RiStopFill : RiVolumeUpLine} aria-label={speaking ? "Stop reading" : "Read aloud"} aria-pressed={speaking} onClick={speak} />
      {speaking && (
        <span aria-hidden className="ms-1 flex h-4 items-end gap-0.5">
          {[0, 1, 2, 3].map((i) => (
            <span key={i} className="w-0.5 origin-bottom animate-pulse rounded-full bg-accent-600 motion-reduce:animate-none" style={{ height: `${40 + ((i * 37) % 60)}%`, animationDelay: `${i * 120}ms` }} />
          ))}
        </span>
      )}
      {onMore && <IconButton variant="ghost" size="sm" icon={RiMore2Line} aria-label="More" onClick={onMore} />}
      <span className="sr-only" aria-live="polite">{copied ? "Copied to clipboard" : ""}</span>
    </div>
  );
}

/* ---------------------------------------------------------- VersionSwitcher */

export interface VersionSwitcherProps {
  /** Every version of the reply, oldest first. */
  versions: ReactNode[];
  /** Controlled index. Defaults to the newest. */
  index?: number;
  onIndexChange?: (index: number) => void;
  /** Shows a regenerate button; call it, then add the new version to `versions`. */
  onRegenerate?: () => void;
  className?: string;
}

/**
 * VersionSwitcher: flip between regenerated versions of one reply. The text
 * cross-fades instead of jumping, and the counter reads "2 of 3".
 */
export function VersionSwitcher({ versions, index, onIndexChange, onRegenerate, className }: VersionSwitcherProps) {
  const count = versions.length;
  const [own, setOwn] = useState(Math.max(0, count - 1));
  const cur = Math.min(index ?? own, Math.max(0, count - 1));
  const [fade, setFade] = useState(false);
  const last = useRef(count);
  useEffect(() => {
    // A new version arrived: jump to it.
    if (count > last.current && index === undefined) setOwn(count - 1);
    last.current = count;
  }, [count, index]);
  const go = (i: number) => {
    if (i < 0 || i >= count || i === cur) return;
    setFade(true);
    window.setTimeout(() => {
      setOwn(i);
      onIndexChange?.(i);
      setFade(false);
    }, 150);
  };
  return (
    <div className={cx("flex flex-col gap-2", className)}>
      <div aria-live="polite" className={cx("min-w-0 transition-[opacity,filter] duration-200 ease-in-out motion-reduce:transition-none", fade ? "opacity-0 blur-[2px]" : "opacity-100 blur-0")}>
        {versions[cur]}
      </div>
      <div className="flex items-center gap-1 text-caption text-fg-tertiary">
        <IconButton variant="ghost" size="sm" icon={RiArrowLeftSLine} aria-label="Previous version" disabled={cur === 0} onClick={() => go(cur - 1)} />
        <span className="min-w-12 text-center tabular-nums">{count ? `${cur + 1} of ${count}` : "0 of 0"}</span>
        <IconButton variant="ghost" size="sm" icon={RiArrowRightSLine} aria-label="Next version" disabled={cur >= count - 1} onClick={() => go(cur + 1)} />
        {onRegenerate && <IconButton variant="ghost" size="sm" icon={RiRefreshLine} aria-label="Regenerate" onClick={onRegenerate} />}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------ ReplyFeedback */

export interface ReplyFeedbackProps {
  /** Reasons offered after a thumbs down. */
  reasons?: string[];
  onSubmit?: (feedback: { rating: "up" | "down"; reasons: string[]; note: string }) => void;
  className?: string;
}

const DEFAULT_REASONS = ["Not accurate", "Missed the point", "Too long", "Outdated", "Unsafe or harmful", "Other"];

/**
 * ReplyFeedback: rate a reply, then say what missed. A thumbs down opens
 * reason chips and a note; submitting folds the form into a thank-you line.
 */
export function ReplyFeedback({ reasons = DEFAULT_REASONS, onSubmit, className }: ReplyFeedbackProps) {
  const [rating, setRating] = useState<"up" | "down" | null>(null);
  const [picked, setPicked] = useState<string[]>([]);
  const [note, setNote] = useState("");
  const [sent, setSent] = useState(false);
  const noteId = useId();
  const toggle = (r: string) => setPicked((p) => (p.includes(r) ? p.filter((x) => x !== r) : [...p, r]));
  const send = () => {
    if (!rating) return;
    onSubmit?.({ rating, reasons: picked, note });
    setSent(true);
  };
  if (sent) {
    return (
      <p role="status" className={cx("flex animate-reveal items-center gap-2 text-body-sm text-fg-secondary", className)}>
        <RiCheckLine className="size-4 text-status-success-fg" aria-hidden />
        Thanks. This helps the agent do better next time.
      </p>
    );
  }
  return (
    <Frame title="How was this reply?" className={className} panelClassName="flex flex-col gap-4 p-4">
      <div className="flex gap-2">
        {(["up", "down"] as const).map((r) => {
          const on = rating === r;
          const Icon = r === "up" ? (on ? RiThumbUpFill : RiThumbUpLine) : on ? RiThumbDownFill : RiThumbDownLine;
          return (
            <button
              key={r}
              type="button"
              aria-pressed={on}
              onClick={() => { setRating(r); if (r === "up") setPicked([]); }}
              className={cx(
                "flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-control-md border px-3 py-2 text-body-sm-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus",
                EASE_COLOR,
                on ? "border-accent-600/40 bg-accent-600/10 text-action-tertiary-fg" : cx("border-line-field text-fg-secondary", WASH),
              )}
            >
              <Icon className="size-4" aria-hidden />
              {r === "up" ? "Helpful" : "Not helpful"}
            </button>
          );
        })}
      </div>
      <div className={cx("grid", EASE_MOVE, "transition-[grid-template-rows,opacity,margin]", rating === "down" ? "grid-rows-[1fr] opacity-100" : "-mt-4 grid-rows-[0fr] opacity-0")}>
        <div className="flex min-h-0 flex-col gap-3 overflow-hidden">
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="What missed">
            {reasons.map((r) => {
              const on = picked.includes(r);
              return (
                <button
                  key={r}
                  type="button"
                  aria-pressed={on}
                  tabIndex={rating === "down" ? 0 : -1}
                  onClick={() => toggle(r)}
                  className={cx(
                    "max-w-full cursor-pointer truncate rounded-chip border px-2.5 py-1 text-caption-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus",
                    EASE_COLOR,
                    on ? "border-accent-600/40 bg-accent-600/10 text-action-tertiary-fg" : cx("border-line text-fg-secondary", WASH),
                  )}
                >
                  {r}
                </button>
              );
            })}
          </div>
          <label htmlFor={noteId} className="text-caption-strong text-fg-secondary">Anything else?</label>
          <textarea
            id={noteId}
            value={note}
            tabIndex={rating === "down" ? 0 : -1}
            onChange={(e) => setNote(e.target.value)}
            rows={3}
            placeholder="What should it have said?"
            className="w-full resize-none rounded-control-md border border-line-field bg-surface px-3 py-2 text-body-sm text-fg placeholder:text-fg-tertiary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
          />
        </div>
      </div>
      <div className="flex justify-end">
        <Button size="sm" isDisabled={!rating} onPress={send}>Send feedback</Button>
      </div>
    </Frame>
  );
}

/* --------------------------------------------------------------- SourcePile */

export interface ReplySource {
  title: string;
  /** Shown as the site; also gives the initial in the stacked badge. */
  domain: string;
  url?: string;
  /** The passage the reply relied on, shown when the row opens. */
  quote?: string;
}

export interface SourcePileProps {
  sources: ReplySource[];
  /** Badges shown in the folded pill. Default 4. */
  peek?: number;
  defaultOpen?: boolean;
  className?: string;
}

const HUES = ["bg-accent-600", "bg-status-success-solid", "bg-status-warning-solid", "bg-chart-4", "bg-chart-5"];
const hue = (s: string) => HUES[[...s].reduce((a, c) => a + c.charCodeAt(0), 0) % HUES.length] ?? HUES[0];

function SiteBadge({ domain, className }: { domain: string; className?: string }) {
  return (
    <span aria-hidden className={cx("grid size-5 shrink-0 place-items-center rounded-full text-micro-emphasis text-on-action uppercase ring-2 ring-surface", hue(domain), className)}>
      {domain.replace(/^www\./, "").charAt(0)}
    </span>
  );
}

/**
 * SourcePile: everything the agent read, folded into one quiet pill of
 * stacked site badges. Open it for the numbered list; open a row for the
 * exact passage that was used.
 */
export function SourcePile({ sources, peek = 4, defaultOpen = false, className }: SourcePileProps) {
  const [open, setOpen] = useState(defaultOpen);
  const [quote, setQuote] = useState<number | null>(null);
  const listId = useId();
  return (
    <div className={cx("flex min-w-0 flex-col gap-2", className)}>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={listId}
        onClick={() => setOpen(!open)}
        className={cx("flex w-fit max-w-full cursor-pointer items-center gap-2 rounded-chip border border-line bg-surface py-1 ps-1.5 pe-2.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus", EASE_COLOR, WASH)}
      >
        <span className="flex -space-x-1.5">
          {sources.slice(0, peek).map((s, i) => <SiteBadge key={`${s.domain}-${i}`} domain={s.domain} />)}
        </span>
        <span className="truncate text-caption-strong text-fg-secondary">{sources.length} {sources.length === 1 ? "source" : "sources"}</span>
        <RiArrowDownSLine className={cx("size-4 shrink-0 text-icon-tertiary", EASE_MOVE, open && "rotate-180")} aria-hidden />
      </button>
      <div id={listId} className={cx("grid", "transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.2,0.8,0.2,1)] motion-reduce:transition-none", open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0")}>
        <ol className="flex min-h-0 flex-col gap-1 overflow-hidden" aria-label="Sources">
          {sources.map((s, i) => (
            <li key={`${s.title}-${i}`} className="min-w-0">
              <button
                type="button"
                tabIndex={open ? 0 : -1}
                aria-expanded={quote === i}
                onClick={() => setQuote(quote === i ? null : i)}
                className={cx("flex w-full min-w-0 cursor-pointer items-center gap-2.5 rounded-item px-2 py-1.5 text-start focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus", EASE_COLOR, WASH)}
              >
                <span className="w-4 shrink-0 text-end text-caption tabular-nums text-fg-tertiary">{i + 1}</span>
                <SiteBadge domain={s.domain} className="ring-0" />
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate text-body-sm text-fg" title={s.title}>{s.title}</span>
                  <span className="truncate text-caption text-fg-tertiary">{s.domain}</span>
                </span>
                {s.url && (
                  <a href={s.url} target="_blank" rel="noreferrer" tabIndex={open ? 0 : -1} onClick={(e) => e.stopPropagation()} aria-label={`Open ${s.title}`} className="shrink-0 rounded-item p-1 text-icon-tertiary hover:text-fg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus">
                    <RiArrowRightUpLine className="size-4" aria-hidden />
                  </a>
                )}
              </button>
              {quote === i && s.quote && (
                <blockquote className="ms-8 mb-1 animate-reveal border-s-2 border-accent-600/40 ps-3 text-caption text-fg-secondary">“{s.quote}”</blockquote>
              )}
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}

/* ----------------------------------------------------------- StreamingReply */

export interface StreamingReplyProps {
  /** The full answer. `[1]`, `[2]`… become citation chips for `sources`. */
  text: string;
  sources?: ReplySource[];
  /** Follow-up prompts offered once the answer finishes. */
  suggestions?: string[];
  onSuggestion?: (s: string) => void;
  /** Characters revealed per tick (every 30ms). Default 3. */
  speed?: number;
  /** Starts streaming again when it changes. */
  runKey?: string | number;
  className?: string;
}

/**
 * StreamingReply: an answer that writes itself in, with numbered citation
 * chips that point at the sources below, and next-step prompts once done.
 * A caret blinks at the end while it streams.
 */
export function StreamingReply({ text, sources = [], suggestions = [], onSuggestion, speed = 3, runKey, className }: StreamingReplyProps) {
  const [shown, setShown] = useState(0);
  const done = shown >= text.length;
  useEffect(() => {
    if (typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) { setShown(text.length); return; }
    setShown(0);
    const id = window.setInterval(() => setShown((n) => { if (n >= text.length) { window.clearInterval(id); return n; } return n + speed; }), 30);
    return () => window.clearInterval(id);
  }, [text, speed, runKey]);
  const parts = text.slice(0, shown).split(/(\[\d+\])/g);
  return (
    <div className={cx("flex min-w-0 flex-col gap-3", className)}>
      <p className="text-body-md text-fg" aria-busy={!done}>
        {parts.map((p, i) => {
          const m = /^\[(\d+)\]$/.exec(p);
          if (!m) return <span key={i}>{p}</span>;
          const n = Number(m[1]);
          const src = sources[n - 1];
          return (
            <a
              key={i}
              href={src?.url ?? `#source-${n}`}
              title={src ? `${src.title} · ${src.domain}` : undefined}
              className={cx("mx-0.5 inline-grid h-4 min-w-4 animate-reveal place-items-center rounded-chip bg-accent-600/12 px-1 align-[1px] text-micro-emphasis text-action-tertiary-fg no-underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus", EASE_COLOR, "hover:bg-accent-600/20")}
            >
              {n}
            </a>
          );
        })}
        {!done && <span aria-hidden className="ms-0.5 inline-block h-4 w-0.5 animate-pulse bg-accent-600 align-[-2px] motion-reduce:animate-none" />}
      </p>
      {done && sources.length > 0 && <SourcePile sources={sources} className="animate-reveal" />}
      {done && suggestions.length > 0 && (
        <div className="flex animate-reveal flex-wrap gap-1.5" aria-label="Next steps">
          {suggestions.map((s) => (
            <button key={s} type="button" onClick={() => onSuggestion?.(s)} className={cx("max-w-full cursor-pointer truncate rounded-chip border border-line px-2.5 py-1 text-caption-strong text-fg-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus", EASE_COLOR, WASH, "hover:text-fg")} title={s}>
              {s}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
