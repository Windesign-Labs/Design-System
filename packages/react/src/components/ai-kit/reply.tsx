"use client";
// Chat blocks: what sits under and around an assistant reply.
import { CopiedTick } from "../../icons/animated-tick";
import { useEffect, useId, useMemo, useRef, useState, type ReactNode } from "react";
import { ArrowUpRightIcon } from "../../icons/generated/arrow-up-right";
import { CheckIcon } from "../../icons/generated/check";
import { ChevronDownIcon } from "../../icons/generated/chevron-down";
import { ChevronLeftIcon } from "../../icons/generated/chevron-left";
import { ChevronRightIcon } from "../../icons/generated/chevron-right";
import { CopyIcon } from "../../icons/generated/copy";
import { MoreVerticalIcon } from "../../icons/generated/more-vertical";
import { BlockquoteIcon } from "../../icons/generated/blockquote";
import { RefreshIcon } from "../../icons/generated/refresh";
import { StopSolidIcon } from "../../icons/generated/stop";
import { ThumbDownIcon, ThumbDownSolidIcon } from "../../icons/generated/thumb-down";
import { ThumbUpIcon, ThumbUpSolidIcon } from "../../icons/generated/thumb-up";
import { VolumeIcon } from "../../icons/generated/volume";
import { Button } from "../button/button";
import { Popover } from "../popover/popover";
import { Skeleton } from "../skeleton/skeleton";
import { IconButton, IconLinkButton } from "../buttons/icon-button";
import { Avatar } from "../avatar/avatar";
import { AvatarGroup } from "../avatar-group/avatar-group";
import { Citation, CitationCard } from "../citation/citation";
import { SegmentedControl, SegmentedControlItem } from "../segmented-control/segmented-control";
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
  /** Controls read-aloud from outside, e.g. to stop it when the reading ends. */
  speaking?: boolean;
  onMore?: () => void;
  /** Shows a pager through regenerated versions: "‹ 2/3 ›". */
  version?: { index: number; count: number; onChange: (index: number) => void };
  /** Reasons offered when the reply is rated down. Give them to ask why. */
  reasons?: string[];
  onFeedback?: (feedback: { reasons: string[]; note: string }) => void;
  className?: string;
}

/**
 * ReplyActions: copy, regenerate, rate and read aloud, in one quiet row under
 * an answer. Every button is a ghost icon button, so the row disappears into
 * the reply until a pointer finds it. With `version` it pages through the
 * regenerated versions; with `reasons`, a thumbs down asks what missed in a
 * small sheet anchored to the button.
 */
export function ReplyActions({ text, onRegenerate, onRate, onSpeak, speaking: speakingProp, onMore, version, reasons, onFeedback, className }: ReplyActionsProps) {
  const [copied, setCopied] = useState(false);
  const [rating, setRating] = useState<ReplyRating>(null);
  const [ownSpeaking, setSpeaking] = useState(false);
  const speaking = speakingProp ?? ownSpeaking;
  const [asking, setAsking] = useState(false);
  const [thanked, setThanked] = useState(false);
  const downRef = useRef<HTMLSpanElement>(null);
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
    setThanked(false);
    if (next === "down" && reasons?.length) setAsking(true);
  };
  const speak = () => {
    const next = !speaking;
    setSpeaking(next);
    onSpeak?.(next);
  };
  return (
    <div role="toolbar" aria-label="Reply actions" className={cx("flex flex-wrap items-center gap-0.5", className)}>
      <IconButton variant="ghost" size="sm" icon={copied ? CopiedTick : CopyIcon} aria-label={copied ? "Copied" : "Copy"} onClick={copy} className={copied ? "text-status-success-fg" : undefined} />
      {onRegenerate && <IconButton variant="ghost" size="sm" icon={RefreshIcon} aria-label="Regenerate" onClick={onRegenerate} />}
      {version && version.count > 1 && (
        <span className="flex items-center text-caption tabular-nums text-fg-tertiary">
          <IconButton variant="ghost" size="sm" icon={ChevronLeftIcon} aria-label="Previous version" disabled={version.index === 0} onClick={() => version.onChange(version.index - 1)} />
          <span key={version.index} className="min-w-8 animate-number-fade text-center" aria-live="polite">{version.index + 1}/{version.count}</span>
          <IconButton variant="ghost" size="sm" icon={ChevronRightIcon} aria-label="Next version" disabled={version.index >= version.count - 1} onClick={() => version.onChange(version.index + 1)} />
        </span>
      )}
      <IconButton variant="ghost" size="sm" icon={rating === "up" ? ThumbUpSolidIcon : ThumbUpIcon} aria-label="Good reply" aria-pressed={rating === "up"} onClick={() => rate("up")} className={rating === "up" ? "text-action-tertiary-fg" : undefined} />
      <span ref={downRef} className="inline-flex">
        <IconButton variant="ghost" size="sm" icon={rating === "down" ? ThumbDownSolidIcon : ThumbDownIcon} aria-label="Bad reply" aria-pressed={rating === "down"} onClick={() => rate("down")} className={rating === "down" ? "text-action-tertiary-fg" : undefined} />
      </span>
      {reasons?.length ? (
        <Popover triggerRef={downRef} isOpen={asking} onOpenChange={setAsking} placement="bottom start" title="What missed?" className="w-80">
          <FeedbackForm reasons={reasons} onSend={(f) => { onFeedback?.(f); setAsking(false); setThanked(true); }} />
        </Popover>
      ) : null}
      <IconButton variant="ghost" size="sm" icon={speaking ? StopSolidIcon : VolumeIcon} aria-label={speaking ? "Stop reading" : "Read aloud"} aria-pressed={speaking} onClick={speak} />
      {speaking && (
        <span aria-hidden className="ms-1 flex h-4 items-end gap-0.5">
          {[0, 1, 2, 3].map((i) => (
            <span key={i} className="w-0.5 origin-bottom animate-pulse rounded-full bg-accent-600 motion-reduce:animate-none" style={{ height: `${40 + ((i * 37) % 60)}%`, animationDelay: `${i * 120}ms` }} />
          ))}
        </span>
      )}
      {onMore && <IconButton variant="ghost" size="sm" icon={MoreVerticalIcon} aria-label="More" onClick={onMore} />}
      {thanked && <span role="status" className="ms-1 animate-reveal text-caption text-fg-tertiary">Thanks for telling us</span>}
      <span className="sr-only" aria-live="polite">{copied ? "Copied to clipboard" : ""}</span>
    </div>
  );
}

/** Reason chips, a note and Send: the body of a thumbs-down sheet. */
function FeedbackForm({ reasons, onSend }: { reasons: string[]; onSend: (f: { reasons: string[]; note: string }) => void }) {
  const [picked, setPicked] = useState<string[]>([]);
  const [note, setNote] = useState("");
  return (
    <div className="flex flex-col gap-3">
      <TagGroup aria-label="What missed" size="sm" selectionMode="multiple" selectedKeys={picked} onSelectionChange={(k) => setPicked([...k].map(String))}>
        {reasons.map((r) => <Tag key={r} id={r}>{r}</Tag>)}
      </TagGroup>
      <Textarea aria-label="Anything else?" value={note} onChange={setNote} rows={2} placeholder="What should it have said?" />
      <Button size="sm" className="self-end" isDisabled={!picked.length && !note.trim()} onPress={() => onSend({ reasons: picked, note })}>Send</Button>
    </div>
  );
}

/* ---------------------------------------------------------------- ReplyText */

/** Splits text into words and the spaces between them, keeping both. */
const tokens = (t: string) => t.split(/(\s+)/).filter(Boolean);

/**
 * Marks the words in `next` that are not in `prev`, by a longest common
 * subsequence over words. Used to show what a regenerated version changed.
 */
export function changedWords(prev: string, next: string): boolean[] {
  const a = prev.split(/\s+/).filter(Boolean);
  const b = next.split(/\s+/).filter(Boolean);
  const dp = Array.from({ length: a.length + 1 }, () => new Array<number>(b.length + 1).fill(0));
  for (let i = a.length - 1; i >= 0; i--) for (let j = b.length - 1; j >= 0; j--) dp[i]![j] = a[i] === b[j] ? dp[i + 1]![j + 1]! + 1 : Math.max(dp[i + 1]![j]!, dp[i]![j + 1]!);
  const out = new Array<boolean>(b.length).fill(true);
  for (let i = 0, j = 0; i < a.length && j < b.length; ) {
    if (a[i] === b[j]) { out[j] = false; i++; j++; } else if (dp[i + 1]![j]! >= dp[i]![j + 1]!) i++; else j++;
  }
  return out;
}

export interface ReplyTextProps {
  text: string;
  /** The version before; words that changed are washed in accent for a moment. */
  previous?: string;
  /** Reading aloud: each word lights in turn. */
  reading?: boolean;
  /** Milliseconds per word while reading. Default 280. */
  wordMs?: number;
  onReadEnd?: () => void;
  className?: string;
}

/**
 * ReplyText: an answer's text that can show what a new version changed and
 * follow along while it is read aloud, one lit word at a time. Hook
 * `reading` to a real speech engine's boundary events for exact timing.
 */
export function ReplyText({ text, previous, reading = false, wordMs = 280, onReadEnd, className }: ReplyTextProps) {
  const parts = useMemo(() => tokens(text), [text]);
  const changed = useMemo(() => (previous != null && previous !== text ? changedWords(previous, text) : null), [previous, text]);
  const [fresh, setFresh] = useState(false);
  const [at, setAt] = useState(-1);
  useEffect(() => {
    if (!changed) return;
    setFresh(true);
    const id = window.setTimeout(() => setFresh(false), 2400);
    return () => window.clearTimeout(id);
  }, [changed]);
  const words = parts.filter((p) => !/^\s+$/.test(p)).length;
  const end = useRef(onReadEnd);
  end.current = onReadEnd;
  useEffect(() => {
    if (!reading) { setAt(-1); return; }
    setAt(0);
    const id = window.setInterval(() => setAt((i) => {
      if (i + 1 >= words) { window.clearInterval(id); window.setTimeout(() => end.current?.(), wordMs); return i; }
      return i + 1;
    }), wordMs);
    return () => window.clearInterval(id);
  }, [reading, words, wordMs]);
  let w = -1;
  return (
    <p className={cx("text-body-md text-fg", className)}>
      {parts.map((p, i) => {
        if (/^\s+$/.test(p)) return p;
        w++;
        const lit = reading && w === at;
        const isNew = fresh && changed?.[w];
        return (
          <span
            key={i}
            aria-current={lit ? "true" : undefined}
            className={cx(
              "rounded-xs transition-[background-color,color] duration-(--ds-motion-duration-fast) ease-in-out motion-reduce:transition-none",
              lit ? "bg-accent-600/18 text-fg" : isNew ? "bg-status-success text-status-success-text" : "bg-transparent",
              reading && w > at && "text-fg-secondary",
            )}
          >
            {p}
          </span>
        );
      })}
    </p>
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
  /** A new version is being written: skeleton lines stand in for it. */
  isGenerating?: boolean;
  /** The plain text of a version, for the copy button. Omit to hide it. */
  copyText?: (index: number) => string;
  className?: string;
}

/**
 * VersionSwitcher: flip between regenerated versions of one reply. The text
 * cross-fades instead of jumping, and the counter reads "2 of 3". Every
 * version is kept; while a new one is written, skeleton lines hold its place.
 */
export function VersionSwitcher({ versions, index, onIndexChange, onRegenerate, isGenerating = false, copyText, className }: VersionSwitcherProps) {
  const [copied, setCopied] = useState(false);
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
        {isGenerating ? (
          <div className="flex flex-col gap-2 py-1" aria-label="Writing a new version" role="status">
            <Skeleton className="h-3.5 w-full" />
            <Skeleton className="h-3.5 w-11/12" />
            <Skeleton className="h-3.5 w-2/3" />
          </div>
        ) : (
          versions[cur]
        )}
      </div>
      <div className="flex items-center gap-1 text-caption text-fg-tertiary">
        <IconButton variant="ghost" size="sm" icon={ChevronLeftIcon} aria-label="Previous version" disabled={cur === 0} onClick={() => go(cur - 1)} />
        <span className="min-w-12 text-center tabular-nums">{count ? `${cur + 1} of ${count}` : "0 of 0"}</span>
        <IconButton variant="ghost" size="sm" icon={ChevronRightIcon} aria-label="Next version" disabled={cur >= count - 1} onClick={() => go(cur + 1)} />
        {onRegenerate && <IconButton variant="ghost" size="sm" icon={RefreshIcon} aria-label="Regenerate" disabled={isGenerating} onClick={onRegenerate} />}
        {copyText && (
          <IconButton
            variant="ghost"
            size="sm"
            icon={copied ? CopiedTick : CopyIcon}
            aria-label={copied ? "Copied" : "Copy this version"}
            className={copied ? "text-status-success-fg" : undefined}
            onClick={async () => {
              try { await navigator.clipboard?.writeText(copyText(cur)); } catch { /* clipboard may be blocked */ }
              setCopied(true);
              window.setTimeout(() => setCopied(false), 1600);
            }}
          />
        )}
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
        <CheckIcon className="size-4 text-status-success-fg" aria-hidden />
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
        <ToggleButton id="up" icon={rating === "up" ? ThumbUpSolidIcon : ThumbUpIcon}>Helpful</ToggleButton>
        <ToggleButton id="down" icon={rating === "down" ? ThumbDownSolidIcon : ThumbDownIcon}>Not helpful</ToggleButton>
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
  /** The passage the reply relied on, shown when the row opens and in the citation card. */
  quote?: string;
  /** Words in the passage to highlight in the citation card. */
  highlight?: string[];
  /** What kind of source, e.g. "Web", "Docs", "Data". The open list filters by it. */
  kind?: string;
  /** How much the answer drew on it, 0 to 1. Shown as a bar in the open list. */
  contribution?: number;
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
  const [kind, setKind] = useState("all");
  const listId = useId();
  const kinds = [...new Set(sources.map((x) => x.kind).filter((k): k is string => Boolean(k)))];
  const showContribution = sources.some((x) => x.contribution != null);
  return (
    <div className={cx("flex min-w-0 flex-col gap-2", className)}>
      <Button
        size="sm"
        variant="secondary"
        aria-expanded={open}
        aria-controls={listId}
        onPress={() => setOpen(!open)}
        trailingIcon={ChevronDownIcon}
        className={cx("max-w-full self-start [&>svg:last-child]:transition-transform [&>svg:last-child]:duration-(--ds-motion-duration-move)", open && "[&>svg:last-child]:rotate-180")}
      >
        <AvatarGroup size="xs" aria-label="Source sites">
          {sources.slice(0, peek).map((s, i) => <Avatar key={`${s.domain}-${i}`} size="xs" color={hue(s.domain)} initials={initial(s.domain)} />)}
        </AvatarGroup>
        <span className="truncate">{sources.length} {sources.length === 1 ? "source" : "sources"}</span>
      </Button>
      <div id={listId} className={cx("grid", "transition-[grid-template-rows,opacity] duration-(--ds-motion-duration-move) ease-glide motion-reduce:transition-none", open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0")}>
        <div className="flex min-h-0 flex-col gap-2 overflow-hidden">
        {kinds.length > 1 && (
          <SegmentedControl aria-label="Filter sources" selectedKeys={[kind]} onSelectionChange={(k) => setKind(String([...k][0] ?? "all"))} className="self-start">
            <SegmentedControlItem id="all">All</SegmentedControlItem>
            {kinds.map((k) => <SegmentedControlItem key={k} id={k}>{k}</SegmentedControlItem>)}
          </SegmentedControl>
        )}
        <ol data-open={open} className="bui-stagger flex flex-col gap-1" aria-label="Sources">
          {sources.map((s, i) => kind !== "all" && s.kind !== kind ? null : (
            <li key={`${s.title}-${i}`} className="min-w-0 animate-reveal">
              <div className="flex w-full min-w-0 items-center gap-2.5 rounded-item px-2 py-1.5">
                <span className="w-4 shrink-0 text-end text-caption tabular-nums text-fg-tertiary">{i + 1}</span>
                <Avatar size="xs" color={hue(s.domain)} initials={initial(s.domain)} />
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate text-body-sm text-fg" title={s.title}>{s.title}</span>
                  <span className="truncate text-caption text-fg-tertiary">{s.domain}{s.kind ? ` · ${s.kind}` : ""}</span>
                </span>
                {showContribution && s.contribution != null && (
                  <span className="flex shrink-0 items-center gap-1.5" title={`Used for ${Math.round(s.contribution * 100)}% of the answer`}>
                    <span className="h-1.5 w-12 overflow-hidden rounded-full bg-sunken max-sm:hidden" aria-hidden>
                      <span className="block h-full rounded-full bg-accent-600 transition-[width] duration-(--ds-motion-duration-move) ease-glide motion-reduce:transition-none" style={{ width: open ? `${s.contribution * 100}%` : "0%" }} />
                    </span>
                    <span className="w-8 text-end text-caption tabular-nums text-fg-secondary">{Math.round(s.contribution * 100)}%</span>
                  </span>
                )}
                {s.quote && <IconButton variant="ghost" size="sm" icon={BlockquoteIcon} tabIndex={open ? 0 : -1} aria-expanded={quote === i} aria-label={`${quote === i ? "Hide" : "Show"} the passage from ${s.title}`} onClick={() => setQuote(quote === i ? null : i)} />}
                {s.url && <IconLinkButton href={s.url} target="_blank" rel="noreferrer" size="sm" variant="ghost" icon={ArrowUpRightIcon} tabIndex={open ? 0 : -1} aria-label={`Open ${s.title}`} />}
              </div>
              {quote === i && s.quote && (
                <blockquote className="ms-8 mb-1 animate-reveal border-s-2 border-accent-600/40 ps-3 text-caption text-fg-secondary">“{s.quote}”</blockquote>
              )}
            </li>
          ))}
        </ol>
        </div>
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
  /** Reveal by character (default) or by whole word. */
  unit?: "char" | "word";
  /** Called once the whole answer is shown. */
  onDone?: () => void;
  /** Hide the source pile and the follow-ups (when a parent shows them). */
  bare?: boolean;
  className?: string;
}

/**
 * StreamingReply: an answer that writes itself in, with numbered citation
 * chips that point at the sources below, and next-step prompts once done.
 * A caret blinks at the end while it streams.
 */
export function StreamingReply({ text, sources = [], suggestions = [], onSuggestion, speed = 3, runKey, unit = "char", onDone, bare = false, className }: StreamingReplyProps) {
  // A speed as long as the text shows it whole at once (an earlier turn).
  const whole = speed >= text.length;
  const [shown, setShown] = useState(whole ? text.length : 0);
  const done = shown >= text.length;
  const doneRef = useRef(onDone);
  doneRef.current = onDone;
  useEffect(() => {
    if (done) doneRef.current?.();
  }, [done]);
  useEffect(() => {
    if (whole || (typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches)) { setShown(text.length); return; }
    setShown(0);
    // By word: step to the end of the next `speed` words (a citation counts as one).
    const next = (n: number) => {
      if (unit === "char") return n + speed;
      let i = n;
      for (let k = 0; k < speed && i < text.length; k++) {
        while (i < text.length && /\s/.test(text[i]!)) i++;
        while (i < text.length && !/\s/.test(text[i]!)) i++;
      }
      return i;
    };
    const id = window.setInterval(() => setShown((n) => { if (n >= text.length) { window.clearInterval(id); return n; } return next(n); }), unit === "char" ? 30 : 70);
    return () => window.clearInterval(id);
  }, [text, speed, runKey, unit, whole]);
  const parts = text.slice(0, shown).split(/(\[\d+\])/g);
  return (
    <div className={cx("flex min-w-0 flex-col gap-3", className)}>
      <p className="text-body-md text-fg" aria-busy={!done}>
        {parts.map((p, i) => {
          const m = /^\[(\d+)\]$/.exec(p);
          if (!m) return <span key={i} className={unit === "word" ? "animate-reveal" : undefined}>{p}</span>;
          const n = Number(m[1]);
          const src = sources[n - 1];
          if (src) return <CitationCard key={i} n={n} source={{ site: src.domain, title: src.title, passage: src.quote, highlight: src.highlight, url: src.url }} className="animate-reveal" />;
          return <Citation key={i} n={n} href={`#source-${n}`} className="animate-reveal" />;
        })}
        {!done && <span aria-hidden className="ms-0.5 inline-block h-4 w-0.5 animate-pulse bg-accent-600 align-[-2px] motion-reduce:animate-none" />}
      </p>
      {!bare && done && sources.length > 0 && <SourcePile sources={sources} className="animate-reveal" />}
      {!bare && done && suggestions.length > 0 && (
        <div className="flex animate-reveal flex-wrap gap-1.5" aria-label="Next steps">
          {suggestions.map((s) => (
            <Button key={s} size="xs" variant="secondary" onPress={() => onSuggestion?.(s)} className="max-w-full"><span className="truncate" title={s}>{s}</span></Button>
          ))}
        </div>
      )}
    </div>
  );
}
