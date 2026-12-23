"use client";

import { useId, useRef, useState } from "react";
import type { ReactNode } from "react";
import { Button as AriaButton, Input, Tag as AriaTag, TagGroup as AriaTagGroup, TagList, TextField } from "react-aria-components";
import { CloseIcon } from "../../icons/generated/close";
import { useChipMotion } from "../../motion/chip-motion";
import { cssEasing, duration } from "../../motion/tokens";
import { FIELD_DESCRIPTION, FIELD_ERROR, FIELD_INPUT, FIELD_LABEL, fieldShell } from "../../recipes/field";
import type { FieldSize } from "../../recipes/field";
import { focusRing } from "../../recipes/focus-ring";
import { cx } from "../../utils/cx";

/**
 * TagInput: free text turned into tags as you type (labels, keywords, email
 * addresses). Enter or a comma adds, leaving the field adds what is left, and
 * a pasted list is split into one tag each. Backspace in the empty field first
 * picks out the last tag, and a second press removes it, so nothing goes by
 * accident. A tag that is already there pulses instead of doubling.
 *
 * Choosing from a known list is `MultiSelect`; this one takes any text.
 */

export interface TagInputProps {
  label: ReactNode;
  value?: string[];
  defaultValue?: string[];
  onChange?: (tags: string[]) => void;
  placeholder?: string;
  description?: ReactNode;
  /** An error from outside. A rejected tag shows its own message. */
  errorMessage?: ReactNode;
  isInvalid?: boolean;
  isDisabled?: boolean;
  /** Return a message to reject a tag, or null to accept it. */
  validate?: (tag: string) => string | null;
  maxTags?: number;
  /** Characters that end a tag, besides Enter. Default comma and semicolon. */
  separators?: string[];
  size?: FieldSize;
  className?: string;
}

const same = (a: string, b: string) => a.toLocaleLowerCase() === b.toLocaleLowerCase();

export function TagInput({
  label,
  value: controlled,
  defaultValue = [],
  onChange,
  placeholder = "Add a tag",
  description,
  errorMessage,
  isInvalid,
  isDisabled,
  validate,
  maxTags,
  separators = [",", ";"],
  size = "md",
  className,
}: TagInputProps) {
  const [uncontrolled, setUncontrolled] = useState(defaultValue);
  const tags = controlled ?? uncontrolled;
  const latest = useRef(tags);
  latest.current = tags;
  const [text, setText] = useState("");
  const [armed, setArmed] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const [status, setStatus] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const rowRef = useRef<HTMLDivElement>(null);
  const chips = useChipMotion();
  const labelId = useId();
  const helpId = useId();

  const commit = (next: string[]) => {
    latest.current = next;
    setUncontrolled(next);
    onChange?.(next);
  };

  const pulse = (tag: string) => {
    const el = [...(rowRef.current?.querySelectorAll<HTMLElement>("[data-key]") ?? [])].find((node) => same(node.dataset.key ?? "", tag));
    if (!el?.animate || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    el.animate([{ scale: "1" }, { scale: "1.08" }, { scale: "1" }], { duration: duration.move * 1000, easing: cssEasing("standard") });
  };

  /** Adds each piece in turn and returns the text that could not be added. */
  const add = (pieces: string[]) => {
    const next = [...latest.current];
    const added: string[] = [];
    let left = "";
    let message: string | null = null;
    for (const piece of pieces.map((p) => p.trim()).filter(Boolean)) {
      const twin = next.find((tag) => same(tag, piece));
      if (twin) {
        pulse(twin);
        setStatus(`${twin} is already added`);
        continue;
      }
      const rejected = maxTags !== undefined && next.length >= maxTags ? `Up to ${maxTags} tags` : (validate?.(piece) ?? null);
      if (rejected) {
        message = rejected;
        left = left ? `${left}, ${piece}` : piece;
        continue;
      }
      next.push(piece);
      added.push(piece);
    }
    if (added.length) {
      commit(next);
      setStatus(added.length === 1 ? `${added[0]} added` : `${added.length} tags added`);
    }
    setProblem(message);
    return left;
  };

  const remove = (gone: string[]) => {
    setArmed(false);
    void chips.exit(rowRef.current, gone).then(() => {
      commit(latest.current.filter((tag) => !gone.includes(tag)));
      setStatus(`${gone.join(", ")} removed`);
    });
    setProblem(null);
  };

  const change = (next: string) => {
    setArmed(false);
    const pieces = separators.reduce<string[]>((parts, mark) => parts.flatMap((part) => part.split(mark)), [next]);
    if (pieces.length === 1) {
      setText(next);
      if (problem) setProblem(null);
      return;
    }
    // Everything before the last separator is finished; the rest is still being typed.
    const rest = pieces.pop() ?? "";
    const left = add(pieces);
    setText(left || rest.trimStart());
  };

  const last = tags[tags.length - 1];
  const invalid = isInvalid || problem !== null;
  const message = problem ?? (isInvalid ? errorMessage : null);

  return (
    <div className={cx("flex w-full flex-col gap-1", className)}>
      {/* Not a <label>: it names both the tag list and the input. */}
      <span id={labelId} onClick={() => inputRef.current?.focus()} className={cx(FIELD_LABEL, "cursor-default self-start")}>
        {label}
      </span>
      <div
        onClick={(event) => event.target === event.currentTarget && inputRef.current?.focus()}
        className={cx(
          fieldShell({ isDisabled, isInvalid: invalid }, size),
          !isDisabled && "cursor-text hover:not-focus-within:ring-line-field-hover",
          !isDisabled && !invalid && "focus-within:ring-emphasis focus-within:ring-focus",
        )}
      >
        <div ref={rowRef} className={cx("flex min-w-0 flex-1 flex-wrap items-center gap-1", size === "md" ? "py-1.5" : "py-1")}>
          {tags.length > 0 && (
            <AriaTagGroup aria-labelledby={labelId} onRemove={(keys) => remove([...keys].map(String))} className="contents">
              <TagList items={tags.map((tag) => ({ id: tag }))} dependencies={[armed, last, isDisabled]} className="contents">
                {({ id }) => (
                  <AriaTag
                    ref={chips.enter}
                    id={id}
                    textValue={id}
                    data-armed={(armed && id === last) || undefined}
                    className={cx(
                      "inline-flex h-control-xs max-w-full items-center gap-0.5 rounded-chip border border-line-field bg-sunken ps-1.5 pe-0.5 text-caption-strong text-fg",
                      "transition-colors duration-(--ds-motion-duration-base) data-[armed]:border-accent-600 data-[armed]:bg-surface",
                      focusRing,
                    )}
                  >
                    <span className="truncate">{id}</span>
                    <AriaButton
                      slot="remove"
                      isDisabled={isDisabled}
                      className="relative flex size-5 shrink-0 cursor-pointer items-center justify-center rounded-control-xs text-icon-secondary press-icon before:absolute before:start-1/2 before:top-1/2 before:size-6 before:-translate-1/2 rtl:before:translate-x-1/2 data-[hovered]:bg-muted data-[hovered]:text-fg"
                    >
                      <CloseIcon aria-hidden className="size-3.5" />
                    </AriaButton>
                  </AriaTag>
                )}
              </TagList>
            </AriaTagGroup>
          )}
          <TextField aria-labelledby={labelId} aria-describedby={helpId} value={text} onChange={change} isDisabled={isDisabled} isInvalid={invalid} className="flex min-w-16 flex-1">
            <Input
              ref={inputRef}
              placeholder={tags.length ? "" : placeholder}
              onKeyDown={(event) => {
                if (event.nativeEvent.isComposing) return;
                if (event.key === "Enter" && text.trim()) {
                  event.preventDefault();
                  setText(add([text]));
                } else if (event.key === "Backspace" && text === "" && last !== undefined) {
                  if (armed) remove([last]);
                  else {
                    setArmed(true);
                    setStatus(`${last} selected. Press Backspace again to remove it`);
                  }
                } else if (event.key === "Escape" && armed) setArmed(false);
              }}
              onPaste={(event) => {
                const pasted = event.clipboardData.getData("text");
                if (!/[\n\t]/.test(pasted)) return;
                event.preventDefault();
                setText(add(pasted.split(/[\n\t,;]+/)));
              }}
              onBlur={() => {
                setArmed(false);
                if (text.trim()) setText(add([text]));
              }}
              className={cx(FIELD_INPUT, "h-6 ps-0.5")}
            />
          </TextField>
        </div>
      </div>
      <p id={helpId} className={message ? FIELD_ERROR : cx(FIELD_DESCRIPTION, !description && "sr-only")}>
        {message ?? description ?? "Press Enter or comma to add"}
      </p>
      <span role="status" className="sr-only">
        {status}
      </span>
    </div>
  );
}
