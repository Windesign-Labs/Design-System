"use client";
// Chat blocks: what sits under and around an assistant reply.
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import {
  RiArrowLeftSLine, RiArrowRightSLine, RiCheckLine, RiFileCopyLine, RiMore2Line, RiRefreshLine, RiThumbDownFill,
  RiThumbDownLine, RiThumbUpFill, RiThumbUpLine, RiVolumeUpLine, RiStopFill, RiArrowDownSLine, RiArrowRightUpLine, RiDoubleQuotesL,
} from "@remixicon/react";
import { Button } from "../button/button";
import { IconButton, IconLinkButton } from "../buttons/icon-button";
import { Avatar } from "../avatar/avatar";
import { AvatarGroup } from "../avatar-group/avatar-group";
import { Citation } from "../citation/citation";
import { Tag, TagGroup } from "../tag-group/tag-group";
import { Textarea } from "../textarea/textarea";
import { ToggleButton, ToggleButtonGroup } from "../toggle-button/toggle-button";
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
      <div aria-live="polite" className={cx("min-w-0 transition-[opacity,filter] duration-(--ds-motion-duration-moderate) ease-in-out motion-reduce:transition-none", fade ? "opacity-0 blur-[2px]" : "opacity-100 blur-0")}>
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
      <ToggleButtonGroup
        aria-label="Rate this reply"
        selectionMode="single"
        selectedKeys={rating ? [rating] : []}
        onSelectionChange={(k) => { const r = [...k][0] as "up" | "down" | undefined; setRating(r ?? null); if (r !== "down") setPicked([]); }}
        className="grid grid-cols-2 gap-2"
      >
        <ToggleButton id="up" icon={rating === "up" ? RiThumbUpFill : RiThumbUpLine}>Helpful</ToggleButton>
        <ToggleButton id="down" icon={rating === "down" ? RiThumbDownFill : RiThumbDownLine}>Not helpful</ToggleButton>
      </ToggleButtonGroup>
      <div className={cx("grid", EASE_MOVE, "transition-[grid-template-rows,opacity,margin]", rating === "down" ? "grid-rows-[1fr] opacity-100" : "-mt-4 grid-rows-[0fr] opacity-0")}>
        <div className="flex min-h-0 flex-col gap-3 overflow-hidden">
          <TagGroup aria-label="What missed" size="sm" selectionMode="multiple" selectedKeys={picked} onSelectionChange={(k) => setPicked([...k].map(String))}>
            {reasons.map((r) => <Tag key={r} id={r}>{r}</Tag>)}
          </TagGroup>
          <Textarea label="Anything else?" value={note} onChange={setNote} rows={3} placeholder="What should it have said?" />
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

const HUES = ["blue", "lime", "pink", "neutral"] as const;
const hue = (s: string) => HUES[[...s].reduce((a, c) => a + c.charCodeAt(0), 0) % HUES.length] ?? "neutral";
const initial = (domain: string) => domain.replace(/^www\./, "").charAt(0).toUpperCase();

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
      <Button
        size="sm"
        variant="secondary"
        aria-expanded={open}
        aria-controls={listId}
        onPress={() => setOpen(!open)}
        trailingIcon={RiArrowDownSLine}
        className={cx("max-w-full self-start [&>svg:last-child]:transition-transform [&>svg:last-child]:duration-(--ds-motion-duration-move)", open && "[&>svg:last-child]:rotate-180")}
      >
        <AvatarGroup size="xs" aria-label="Source sites">
          {sources.slice(0, peek).map((s, i) => <Avatar key={`${s.domain}-${i}`} size="xs" color={hue(s.domain)} initials={initial(s.domain)} />)}
        </AvatarGroup>
        <span className="truncate">{sources.length} {sources.length === 1 ? "source" : "sources"}</span>
      </Button>
      <div id={listId} className={cx("grid", "transition-[grid-template-rows,opacity] duration-(--ds-motion-duration-move) ease-glide motion-reduce:transition-none", open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0")}>
        <ol className="flex min-h-0 flex-col gap-1 overflow-hidden" aria-label="Sources">
          {sources.map((s, i) => (
            <li key={`${s.title}-${i}`} className="min-w-0">
              <div className="flex w-full min-w-0 items-center gap-2.5 rounded-item px-2 py-1.5">
                <span className="w-4 shrink-0 text-end text-caption tabular-nums text-fg-tertiary">{i + 1}</span>
                <Avatar size="xs" color={hue(s.domain)} initials={initial(s.domain)} />
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate text-body-sm text-fg" title={s.title}>{s.title}</span>
                  <span className="truncate text-caption text-fg-tertiary">{s.domain}</span>
                </span>
                {s.quote && <IconButton variant="ghost" size="sm" icon={RiDoubleQuotesL} tabIndex={open ? 0 : -1} aria-expanded={quote === i} aria-label={`${quote === i ? "Hide" : "Show"} the passage from ${s.title}`} onClick={() => setQuote(quote === i ? null : i)} />}
                {s.url && <IconLinkButton href={s.url} target="_blank" rel="noreferrer" size="sm" variant="ghost" icon={RiArrowRightUpLine} tabIndex={open ? 0 : -1} aria-label={`Open ${s.title}`} />}
              </div>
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
            <Citation key={i} n={n} href={src?.url ?? `#source-${n}`} title={src ? `${src.title} · ${src.domain}` : undefined} className="animate-reveal" />
          );
        })}
        {!done && <span aria-hidden className="ms-0.5 inline-block h-4 w-0.5 animate-pulse bg-accent-600 align-[-2px] motion-reduce:animate-none" />}
      </p>
      {done && sources.length > 0 && <SourcePile sources={sources} className="animate-reveal" />}
      {done && suggestions.length > 0 && (
        <div className="flex animate-reveal flex-wrap gap-1.5" aria-label="Next steps">
          {suggestions.map((s) => (
            <Button key={s} size="xs" variant="secondary" onPress={() => onSuggestion?.(s)} className="max-w-full"><span className="truncate" title={s}>{s}</span></Button>
          ))}
        </div>
      )}
    </div>
  );
}
