"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { CopyIcon } from "../../icons/generated/copy";
import { Button, type ButtonSize, type ButtonVariant, type IconComponent } from "../button/button";
import { AnimatedTick } from "../../icons/animated-tick";
import { cx } from "../../utils/cx";

/**
 * CopyButton: copies a value to the clipboard and confirms with a tick for
 * two seconds. The press shrinks the button, the copy icon gives way to a
 * tick that draws itself in, and with a label the button eases to the width
 * of "Copied" as the new word fades in just after the tick. The outcome ("Copied to clipboard", or the failure) is
 * announced through a polite live region, so it isn't only visual.
 *
 * `value` can be a function, for text that is only known at the moment of
 * copying (the current URL, a generated token).
 */

/** Writes text to the clipboard, falling back to a hidden textarea where the API is unavailable. */
export async function copyToClipboard(text: string) {
  if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text);
    return;
  }
  const area = document.createElement("textarea");
  area.value = text;
  area.setAttribute("readonly", "");
  area.style.position = "fixed";
  area.style.opacity = "0";
  document.body.appendChild(area);
  area.select();
  const ok = document.execCommand("copy");
  area.remove();
  if (!ok) throw new Error("Copy failed");
}

export interface CopyButtonProps {
  /** The resting icon, which turns into the tick on copy. Default: copy. */
  icon?: IconComponent;
  value: string | (() => string);
  /** Default "Copy". Also the accessible name when `iconOnly`. */
  label?: string;
  copiedLabel?: string;
  iconOnly?: boolean;
  size?: ButtonSize;
  variant?: ButtonVariant;
  onCopy?: (value: string) => void;
  className?: string;
}

export function CopyButton({ icon: Icon = CopyIcon, value, label = "Copy", copiedLabel = "Copied", iconOnly = false, size = "sm", variant = "tertiary", onCopy, className }: CopyButtonProps) {
  const [status, setStatus] = useState<"idle" | "copied" | "failed">("idle");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const copy = async () => {
    const text = typeof value === "function" ? value() : value;
    try {
      await copyToClipboard(text);
      setStatus("copied");
      onCopy?.(text);
    } catch {
      setStatus("failed");
    }
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setStatus("idle"), 2000);
  };

  const copied = status === "copied";
  const name = copied ? copiedLabel : label;
  // The copy icon fades back in only on its return, not on first render.
  const returned = useRef(false);
  if (copied) returned.current = true;
  const Return = useMemo(
    () =>
      function IconReturn({ className }: { className?: string }) {
        return <Icon aria-hidden className={cx("animate-label-in", className)} />;
      },
    [Icon],
  );
  const Glyph = copied ? TickGlyph : returned.current ? Return : Icon;

  return (
    <>
      {iconOnly ? (
        <Button variant={variant} size={size} iconOnly leadingIcon={Glyph} aria-label={name} onPress={copy} className={className} />
      ) : (
        <Button variant={variant} size={size} leadingIcon={Glyph} onPress={copy} className={className}>
          <MorphLabel text={name} />
        </Button>
      )}
      <span role="status" className="sr-only">
        {copied ? "Copied to clipboard" : status === "failed" ? "Couldn't copy. Select the text and copy it instead." : ""}
      </span>
    </>
  );
}

/* The two glyphs are stable components, so swapping them remounts the icon
   and replays its entrance: the copy icon pops back in, the tick draws. */
function TickGlyph({ className }: { className?: string }) {
  return <AnimatedTick className={className} delay={60} />;
}

/** The label eases to the width of the new word, which fades in after the tick. */
function MorphLabel({ text }: { text: string }) {
  const sizer = useRef<HTMLSpanElement>(null);
  const [width, setWidth] = useState<number>();
  const initial = useRef(text);
  const changed = useRef(false);
  if (text !== initial.current) changed.current = true;
  useLayoutEffect(() => {
    setWidth(sizer.current?.offsetWidth);
  }, [text]);
  const animate = changed.current;
  return (
    <span
      className="relative inline-flex justify-start overflow-hidden transition-[width] duration-(--ds-motion-duration-move) ease-glide motion-reduce:transition-none"
      style={{ width }}
    >
      <span ref={sizer} aria-hidden className="invisible absolute whitespace-nowrap">
        {text}
      </span>
      <span key={text} className={cx("whitespace-nowrap", animate && "animate-label-in")} style={{ "--ds-label-delay": "140ms" } as CSSProperties}>
        {text}
      </span>
    </span>
  );
}
