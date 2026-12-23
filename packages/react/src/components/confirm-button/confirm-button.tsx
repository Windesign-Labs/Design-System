"use client";

import { useEffect, useRef, useState } from "react";
import { AlertCircleIcon } from "../../icons/generated/alert-circle";
import { AnimatedTick } from "../../icons/animated-tick";
import { AutoSize } from "../../motion/auto-size";
import { duration } from "../../motion/tokens";
import { cx } from "../../utils/cx";
import { Button } from "../button/button";
import type { ButtonProps, IconComponent } from "../button/button";

/**
 * ConfirmButton: asks once more in its own place instead of opening a dialog.
 * The button turns into the question with its two answers, then into the
 * result, with Undo when the action can be taken back and Try again when it
 * failed. A double press never confirms: the answer waits a moment first.
 *
 * Use it for one row or one small thing. When the loss is large or needs
 * explaining, use `AlertDialog`.
 */

export interface ConfirmButtonProps {
  /** The resting label: "Delete". */
  children: string;
  /** The question: "Delete this file?" */
  question: string;
  /** The answer that runs it. Default the resting label. */
  confirmLabel?: string;
  cancelLabel?: string;
  /** What the result says. */
  doneLabel?: string;
  failedLabel?: string;
  /** Return a promise to show it running; a rejection shows the failure. */
  onConfirm: () => void | Promise<unknown>;
  /** Offers Undo after it is done. */
  onUndo?: () => void;
  /** Goes back to the button this long after it is done, in ms. Default 5000. `null` leaves the result up. */
  resetAfter?: number | null;
  icon?: IconComponent;
  variant?: ButtonProps["variant"];
  size?: ButtonProps["size"];
  isDisabled?: boolean;
  className?: string;
}

type Step = "idle" | "asking" | "running" | "done" | "failed";

/** A second press this soon after the first is a double press, not an answer. */
const GUARD_MS = 350;

export function ConfirmButton({
  children,
  question,
  confirmLabel = children,
  cancelLabel = "Cancel",
  doneLabel = "Done",
  failedLabel = "That didn’t work",
  onConfirm,
  onUndo,
  resetAfter = 5000,
  icon,
  variant = "secondary",
  size = "sm",
  isDisabled,
  className,
}: ConfirmButtonProps) {
  const [step, setStep] = useState<Step>("idle");
  const askedAt = useRef(0);
  const root = useRef<HTMLSpanElement>(null);
  const moved = useRef(false);
  const alive = useRef(true);

  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);

  useEffect(() => {
    if (step !== "done" || resetAfter === null) return;
    const id = setTimeout(() => {
      moved.current = root.current?.contains(document.activeElement) ?? false;
      setStep("idle");
    }, resetAfter);
    return () => clearTimeout(id);
  }, [step, resetAfter]);

  // The pressed button is gone at every step, so focus goes to the next one (the safe answer first).
  useEffect(() => {
    if (!moved.current) return;
    moved.current = false;
    const next = root.current?.querySelector<HTMLElement>("button:not([disabled])");
    (next ?? root.current)?.focus();
  }, [step]);

  const go = (next: Step) => {
    moved.current = true;
    setStep(next);
  };

  const run = async () => {
    if (step === "asking" && performance.now() - askedAt.current < GUARD_MS) return;
    try {
      const work = onConfirm();
      if (work instanceof Promise) {
        go("running");
        await work;
      }
      if (alive.current) go("done");
    } catch {
      if (alive.current) go("failed");
    }
  };

  const text = "flex items-center gap-1.5 whitespace-nowrap text-body-md-strong text-fg";
  return (
    <span
      ref={root}
      tabIndex={-1}
      onKeyDown={(event) => {
        if (event.key !== "Escape" || step !== "asking") return;
        event.stopPropagation();
        go("idle");
      }}
      className={cx("inline-flex max-w-full items-center outline-none", className)}
    >
      <AutoSize duration={duration.move}>
        {/* Room for the focus ring, which the sliding edge would clip. */}
        <span key={step === "running" ? "asking" : step} className={cx("inline-flex items-center gap-2 p-1 whitespace-nowrap", step !== "idle" && "animate-label-in")}>
          {step === "idle" && (
            <Button
              variant={variant}
              size={size}
              leadingIcon={icon}
              isDisabled={isDisabled}
              onPress={() => {
                askedAt.current = performance.now();
                go("asking");
              }}
            >
              {children}
            </Button>
          )}
          {(step === "asking" || step === "running") && (
            <>
              <span className={text}>{question}</span>
              <Button variant="ghost" size={size} isDisabled={step === "running"} onPress={() => go("idle")}>
                {cancelLabel}
              </Button>
              <Button variant="danger" size={size} isPending={step === "running"} onPress={() => void run()}>
                {confirmLabel}
              </Button>
            </>
          )}
          {step === "done" && (
            <>
              <span className={text}>
                <AnimatedTick className="size-4 text-status-success-text" />
                {doneLabel}
              </span>
              {onUndo && (
                <Button
                  variant="tertiary"
                  size={size}
                  onPress={() => {
                    onUndo();
                    go("idle");
                  }}
                >
                  Undo
                </Button>
              )}
            </>
          )}
          {step === "failed" && (
            <>
              <span className={text}>
                <AlertCircleIcon aria-hidden className="size-4 text-icon-danger" />
                {failedLabel}
              </span>
              <Button variant="ghost" size={size} onPress={() => go("idle")}>
                {cancelLabel}
              </Button>
              <Button variant="secondary" size={size} onPress={() => void run()}>
                Try again
              </Button>
            </>
          )}
        </span>
      </AutoSize>
      <span role="status" className="sr-only">
        {step === "asking" ? question : step === "running" ? "Working" : step === "done" ? doneLabel : step === "failed" ? failedLabel : ""}
      </span>
    </span>
  );
}
