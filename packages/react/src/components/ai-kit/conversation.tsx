"use client";
// A conversation turn as it happens: the question, the agent waiting,
// thinking and answering, then the finished answer with its sources, actions
// and follow-ups.
import { useEffect, useRef, useState } from "react";
import { Button } from "../button/button";
import { cx } from "../../utils/cx";
import { ReplyActions, SourcePile, StreamingReply, type ReplySource } from "./reply";
import { LoaderMark, ThinkingIndicator } from "./signals";

export interface LiveTurn {
  id: string;
  question: string;
  /** The answer. `[1]`, `[2]`… cite `sources`. */
  answer: string;
  sources?: ReplySource[];
  /** Follow-ups offered once this answer is done. */
  suggestions?: string[];
  /** Status lines shown while the agent thinks about this turn. */
  thinking?: string[];
}

export type LiveAnswerState = "waiting" | "thinking" | "answering" | "done";

export interface LiveAnswerProps {
  /** Every turn, oldest first. The newest one plays. */
  turns: LiveTurn[];
  /**
   * The newest turn's state. Leave it out and the newest turn plays on its
   * own: a moment waiting, a moment thinking, then the answer streams in.
   */
  state?: LiveAnswerState;
  onStateChange?: (state: LiveAnswerState) => void;
  /** A follow-up chip was pressed; add a turn for it. */
  onFollowUp?: (question: string) => void;
  onRegenerate?: (turn: LiveTurn) => void;
  /** Words revealed per tick while answering. Default 2. */
  speed?: number;
  className?: string;
}

const reduced = () => typeof window !== "undefined" && Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches);

/**
 * LiveAnswer: a question and its answer, live. The newest turn waits, thinks
 * (with stepping status lines and a seconds count), then streams its answer
 * word by word with numbered citations. Once done, the sources, the reply
 * actions and the follow-up chips fade in; pressing a chip asks it as a new
 * turn.
 */
export function LiveAnswer({ turns, state, onStateChange, onFollowUp, onRegenerate, speed = 2, className }: LiveAnswerProps) {
  const newest = turns[turns.length - 1];
  const [own, setOwn] = useState<LiveAnswerState>(() => (reduced() ? "done" : "waiting"));
  const cur = state ?? own;
  const [startedAt, setStartedAt] = useState(() => Date.now());
  const changed = useRef(onStateChange);
  changed.current = onStateChange;
  const set = (s: LiveAnswerState) => { setOwn(s); changed.current?.(s); };
  const end = useRef<HTMLDivElement>(null);

  // Play the newest turn on its own when the state is not controlled.
  useEffect(() => {
    if (state !== undefined || !newest) return;
    if (reduced()) { set("done"); return; }
    set("waiting");
    setStartedAt(Date.now());
    const a = window.setTimeout(() => set("thinking"), 700);
    const b = window.setTimeout(() => set("answering"), 700 + 1800);
    return () => { window.clearTimeout(a); window.clearTimeout(b); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [newest?.id, state]);

  useEffect(() => {
    if (cur === "thinking") setStartedAt(Date.now());
  }, [cur]);

  // Keep the newest turn in view as it grows.
  useEffect(() => {
    if (turns.length > 1) end.current?.scrollIntoView?.({ block: "nearest", behavior: reduced() ? "auto" : "smooth" });
  }, [turns.length, cur]);

  return (
    <div className={cx("flex min-w-0 flex-col gap-6", className)}>
      {turns.map((turn) => {
        const isNew = turn === newest;
        const s: LiveAnswerState = isNew ? cur : "done";
        return (
          <article key={turn.id} aria-label={turn.question} className="flex min-w-0 animate-reveal flex-col gap-3">
            <p className="max-w-[85%] self-end rounded-panel rounded-se-xs bg-accent-600/10 px-3.5 py-2 text-body-md break-words text-fg">{turn.question}</p>
            <div aria-live="polite" className="flex min-w-0 flex-col gap-3">
              {s === "waiting" && (
                <span role="status" className="flex animate-reveal items-center gap-2 text-body-sm text-fg-tertiary">
                  <LoaderMark variant="dots" />
                  Waiting for the agent
                </span>
              )}
              {s === "thinking" && <ThinkingIndicator key={turn.id} className="animate-reveal" status={turn.thinking ?? ["Thinking"]} stepMs={900} startedAt={startedAt} />}
              {(s === "answering" || s === "done") && (
                <StreamingReply
                  key={turn.id}
                  text={turn.answer}
                  sources={turn.sources}
                  unit="word"
                  speed={isNew ? speed : turn.answer.length}
                  bare
                  onDone={() => { if (isNew && s === "answering" && state === undefined) set("done"); }}
                />
              )}
              {s === "done" && (
                <div className="flex animate-reveal flex-col gap-3">
                  {turn.sources?.length ? <SourcePile sources={turn.sources} /> : null}
                  <ReplyActions text={turn.answer.replace(/\[\d+\]/g, "")} onRegenerate={onRegenerate ? () => onRegenerate(turn) : undefined} reasons={["Not accurate", "Missed the point", "Too long"]} className="-ms-1.5" />
                  {isNew && turn.suggestions?.length ? (
                    <div className="flex flex-wrap gap-1.5" aria-label="Follow-ups">
                      {turn.suggestions.map((q) => (
                        <Button key={q} size="xs" variant="secondary" onPress={() => onFollowUp?.(q)} className="max-w-full">
                          <span className="truncate" title={q}>{q}</span>
                        </Button>
                      ))}
                    </div>
                  ) : null}
                </div>
              )}
            </div>
          </article>
        );
      })}
      <div ref={end} />
    </div>
  );
}
