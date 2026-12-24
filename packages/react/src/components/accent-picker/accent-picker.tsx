"use client";

import { useRef, useState } from "react";
import { Radio, RadioGroup } from "react-aria-components";
import { CheckIcon } from "../../icons/generated/check";
import { RefreshIcon } from "../../icons/generated/refresh";
import { Button } from "../button/button";
import { ColorPicker } from "../color-picker/color-picker";
import { ACCENT_PRESETS, DEFAULT_ACCENT, contrastWithWhite, useTheme, type TransitionOrigin } from "../../foundations/theme";
import { Expand } from "../../motion/expand";
import { focusRing } from "../../recipes/focus-ring";
import { cx } from "../../utils/cx";

/**
 * AccentPicker: re-tints the whole interface from one row of swatches.
 * Picking a preset sends the new accent out across the page in a circle from
 * the swatch; a custom colour re-tints live as you drag; Reset goes back to
 * the theme's own accent (Cobalt). Reads and writes the accent through `useTheme()`, so it needs a
 * ThemeProvider above it.
 *
 * The presets are chosen colours with visible marks in both themes (see
 * `ACCENT_PRESETS` for the button text on each). A custom colour isn't
 * checked, so the picker says when white text on it would be hard to read.
 */

export interface AccentPickerProps {
  /** Offer a custom colour after the presets. Default true. */
  showCustom?: boolean;
  /** Offer a Reset button. Default true. */
  showReset?: boolean;
  "aria-label"?: string;
  className?: string;
}

/** The centre of the control that has focus, for keyboard-driven changes. */
function focusedCentre(): TransitionOrigin | undefined {
  const el = (document.activeElement as HTMLElement | null)?.closest("label") ?? (document.activeElement as HTMLElement | null);
  if (!el) return undefined;
  const r = el.getBoundingClientRect();
  return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
}

export function AccentPicker({ showCustom = true, showReset = true, "aria-label": ariaLabel = "Accent colour", className }: AccentPickerProps) {
  const { accent, setAccent } = useTheme();
  const pointer = useRef<TransitionOrigin | undefined>(undefined);
  const isPreset = ACCENT_PRESETS.some((p) => p.id === accent);
  const [custom, setCustom] = useState(isPreset ? "#2f6f8f" : accent);
  const contrast = !isPreset ? contrastWithWhite(accent) : 21;
  const warning =
    contrast < 4.5 ? `White text on this colour is hard to read (${contrast.toFixed(1)}:1). Pick a darker one so buttons stay legible.` : null;

  // A click animates from the pointer; a key press from the focused swatch.
  const origin = () => {
    const from = pointer.current ?? focusedCentre();
    pointer.current = undefined;
    return from;
  };

  return (
    <div
      className={cx("flex flex-col", className)}
      onPointerDownCapture={(event) => (pointer.current = { x: event.clientX, y: event.clientY })}
      onKeyDownCapture={() => (pointer.current = undefined)}
    >
      <div className="flex flex-wrap items-center gap-3">
        <RadioGroup aria-label={ariaLabel} orientation="horizontal" value={isPreset ? accent : null} onChange={(value) => setAccent(value, origin())} className="flex flex-wrap gap-2.5">
          {/* Status hues are not offered as an accent; a custom colour is still possible. */}
          {ACCENT_PRESETS.filter((preset) => !preset.hidden).map((preset) => (
            <Radio
              key={preset.id}
              value={preset.id}
              aria-label={preset.label}
              style={{ background: `var(--ds-color-${preset.hue}-${600 + preset.shift})` }}
              className={cx(
                "flex size-9 cursor-pointer items-center justify-center rounded-full shadow-hairline",
                // Hover grows the swatch; the press is the shared one (motion.press.*, small target).
                "[transition:scale_var(--ds-motion-duration-press-out)_var(--ds-motion-press-easing),box-shadow_var(--ds-motion-duration-base)_var(--ds-motion-easing-standard)] data-[hovered]:scale-105 motion-reduce:transition-none",
                "data-[pressed]:scale-(--ds-motion-press-scale-small) data-[pressed]:[transition-duration:var(--ds-motion-duration-press-in),var(--ds-motion-duration-base)]",
                "data-[selected]:ring-emphasis data-[selected]:ring-fg data-[selected]:ring-offset-2 data-[selected]:ring-offset-surface",
                focusRing,
              )}
            >
              {({ isSelected }) => (isSelected ? <CheckIcon aria-hidden className="size-4.5 text-on-action" /> : null)}
            </Radio>
          ))}
        </RadioGroup>

        {showCustom && (
          <span className={cx("rounded-control-md", !isPreset && "ring-emphasis ring-fg ring-offset-2 ring-offset-surface")}>
            <ColorPicker
              label="Custom"
              value={custom}
              swatches={[]}
              onChange={(color) => {
                const hex = color.toString("hex");
                setCustom(hex);
                // Live while dragging, so no reveal animation here.
                setAccent(hex);
              }}
            />
          </span>
        )}

        {showReset && (
          <Button variant="tertiary" size="sm" leadingIcon={RefreshIcon} isDisabled={accent === DEFAULT_ACCENT} onPress={() => setAccent(DEFAULT_ACCENT, origin())}>
            Reset
          </Button>
        )}
      </div>
      {/* One line for screen readers; the warning that people see eases in under the swatches. */}
      <p role="status" className="sr-only">
        {warning ?? `Accent: ${isPreset ? ACCENT_PRESETS.find((p) => p.id === accent)!.label : accent}`}
      </p>
      <Expand open={warning !== null} stagger={false}>
        {warning && (
          <p aria-hidden className="pt-3 text-body-sm text-status-warning-text">
            {warning}
          </p>
        )}
      </Expand>
    </div>
  );
}
