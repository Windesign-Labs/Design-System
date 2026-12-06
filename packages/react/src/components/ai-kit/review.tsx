"use client";
// Questions the agent asks before it starts: one at a time, then a summary.
import { useEffect, useRef, useState } from "react";
import { ArrowLeftIcon } from "../../icons/generated/arrow-left";
import { CheckIcon } from "../../icons/generated/check";
import { Button } from "../button/button";
import { Input } from "../input/input";
import { RadioCard } from "../radio/radio-card";
import { RadioGroup } from "../radio/radio";
import { cx } from "../../utils/cx";
import { Frame } from "./shared";
import { LoaderMark } from "./signals";

export interface DecisionOption {
  id: string;
  label: string;
  /** One line under the label. */
  hint?: string;
}

export interface DecisionQuestion {
  id: string;
  question: string;
  options: DecisionOption[];
  /** Adds an "Other" choice with a text field. */
  allowOther?: boolean;
}

export interface DecisionPromptProps {
  questions: DecisionQuestion[];
  /** Called with every answer (option label, or the typed text for Other) once confirmed. */
  onComplete?: (answers: Record<string, string>) => void;
  title?: string;
  /** The line shown once confirmed. Default "Getting going with these answers". */
  startLine?: string;
  className?: string;
}

const OTHER = "__other";

/**
 * DecisionPrompt: the agent's questions, one multiple-choice question at a
 * time. Picking an answer moves on by itself; Back returns. At the end a
 * summary lists every answer, each one changeable, and Start hands them over
 * with a "getting going" line.
 */
export function DecisionPrompt({ questions, onComplete, title = "A few questions first", startLine = "Getting going with these answers", className }: DecisionPromptProps) {
  const [at, setAt] = useState(0);
  const [picked, setPicked] = useState<Record<string, string>>({});
  const [other, setOther] = useState<Record<string, string>>({});
  const [started, setStarted] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const total = questions.length;
  const summary = at >= total;
  const q = questions[Math.min(at, total - 1)];
  const answer = (id: string) => {
    const p = picked[id];
    if (!p) return "";
    if (p === OTHER) return other[id]?.trim() ?? "";
    return questions.find((x) => x.id === id)?.options.find((o) => o.id === p)?.label ?? "";
  };
  const pick = (value: string) => {
    if (!q) return;
    setPicked((s) => ({ ...s, [q.id]: value }));
    if (value === OTHER) return;
    window.clearTimeout(timer.current);
    // A beat to see the choice land, then the next question.
    timer.current = window.setTimeout(() => setAt((n) => n + 1), 280);
  };
  const start = () => {
    setStarted(true);
    onComplete?.(Object.fromEntries(questions.map((x) => [x.id, answer(x.id)])));
  };

  return (
    <Frame
      title={title}
      meta={<span key={summary ? "s" : at} className="animate-reveal tabular-nums">{started ? "Answers sent" : summary ? "Check your answers" : `Question ${at + 1} of ${total}`}</span>}
      className={className}
      panelClassName="flex flex-col gap-4 p-4"
      toolbar={
        <div className="flex w-full gap-1 px-1" aria-hidden>
          {questions.map((x, i) => (
            <span key={x.id} className="h-1 flex-1 overflow-hidden rounded-full bg-sunken">
              <span className={cx("block h-full origin-left rounded-full bg-accent-600 transition-transform duration-(--ds-motion-duration-move) ease-glide motion-reduce:transition-none rtl:origin-right", i < at || summary ? "scale-x-100" : "scale-x-0")} />
            </span>
          ))}
        </div>
      }
    >
      {!summary && q && (
        <div key={q.id} className="flex animate-reveal flex-col gap-3">
          <p className="text-body-md-strong text-fg" id={`dq-${q.id}`}>{q.question}</p>
          <RadioGroup aria-labelledby={`dq-${q.id}`} value={picked[q.id] ?? null} onChange={pick} className="gap-1.5">
            {q.options.map((o) => <RadioCard key={o.id} value={o.id} title={o.label} description={o.hint} />)}
            {q.allowOther && <RadioCard value={OTHER} title="Other" description="Say it in your own words" />}
          </RadioGroup>
          {picked[q.id] === OTHER && (
            <form className="flex animate-reveal items-end gap-2" onSubmit={(e) => { e.preventDefault(); if (other[q.id]?.trim()) setAt((n) => n + 1); }}>
              <Input autoFocus size="sm" aria-label="Your answer" className="min-w-0 flex-1" value={other[q.id] ?? ""} onChange={(v) => setOther((s) => ({ ...s, [q.id]: v }))} placeholder="Type your answer" />
              <Button size="sm" type="submit" isDisabled={!other[q.id]?.trim()}>Next</Button>
            </form>
          )}
          <div className="flex items-center justify-between">
            <Button size="sm" variant="tertiary" leadingIcon={ArrowLeftIcon} isDisabled={at === 0} onPress={() => setAt((n) => Math.max(0, n - 1))}>Back</Button>
            {picked[q.id] && picked[q.id] !== OTHER && (
              <Button size="sm" variant="tertiary" onPress={() => setAt((n) => n + 1)}>Next</Button>
            )}
          </div>
        </div>
      )}
      {summary && (
        <div className="flex animate-reveal flex-col gap-3">
          <dl className="flex flex-col divide-y divide-line rounded-item border border-line">
            {questions.map((x, i) => (
              <div key={x.id} className="flex min-w-0 items-center gap-3 px-3 py-2.5">
                <CheckIcon className="size-4 shrink-0 text-status-success-fg" aria-hidden />
                <div className="flex min-w-0 flex-1 flex-col">
                  <dt className="truncate text-caption text-fg-tertiary" title={x.question}>{x.question}</dt>
                  <dd className="truncate text-body-sm-strong text-fg" title={answer(x.id)}>{answer(x.id) || "Not answered"}</dd>
                </div>
                {!started && <Button size="xs" variant="tertiary" onPress={() => setAt(i)} aria-label={`Change: ${x.question}`}>Change</Button>}
              </div>
            ))}
          </dl>
          {started ? (
            <p role="status" className="flex animate-reveal items-center gap-2 text-body-sm">
              <LoaderMark variant="dots" />
              <span className="text-shimmer">{startLine}</span>
            </p>
          ) : (
            <div className="flex justify-between">
              <Button size="sm" variant="tertiary" leadingIcon={ArrowLeftIcon} onPress={() => setAt(total - 1)}>Back</Button>
              <Button size="sm" onPress={start}>Start</Button>
            </div>
          )}
        </div>
      )}
    </Frame>
  );
}
