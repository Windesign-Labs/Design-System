"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Button as AriaButton, ColorPicker as AriaColorPicker, DialogTrigger } from "react-aria-components";
import type { Key } from "react-aria-components";
import { ImagePlusIcon } from "../../icons/generated/image-plus";
import { TrashIcon } from "../../icons/generated/trash";
import { ChevronDownSmall } from "../../icons/chevrons";
import { focusRing } from "../../recipes/focus-ring";
import { cx } from "../../utils/cx";
import { Popover } from "../popover/popover";
import { SegmentedControl, SegmentedControlItem } from "../segmented-control/segmented-control";
import { Slider } from "../slider/slider";
import { ColorEditor, ColorWell, DEFAULT_COLOR_SWATCHES } from "./color-picker";

/**
 * FillPicker: a background fill rather than a single colour. Three kinds,
 * switched with a segmented control at the top of the editor:
 *
 *   solid     the full colour editor (area, hue, hex, presets)
 *   gradient  linear or radial, two colour stops and an angle
 *   image     an uploaded image, cover or contain
 *
 * The value is a small object; `fillToCss` turns it into a CSS `background`.
 * An uploaded image is kept as an object URL: upload it yourself in
 * `onChange` if it needs to outlive the page.
 */

export type FillValue =
  | { type: "solid"; color: string }
  | { type: "gradient"; kind: "linear" | "radial"; angle: number; from: string; to: string }
  | { type: "image"; url: string; name?: string; fit: "cover" | "contain" };

export function fillToCss(fill: FillValue): string {
  if (fill.type === "solid") return fill.color;
  if (fill.type === "gradient") {
    return fill.kind === "radial"
      ? `radial-gradient(circle, ${fill.from}, ${fill.to})`
      : `linear-gradient(${fill.angle}deg, ${fill.from}, ${fill.to})`;
  }
  return `center / ${fill.fit} no-repeat url("${fill.url}")`;
}

export interface FillPickerProps {
  value?: FillValue;
  defaultValue?: FillValue;
  onChange?: (value: FillValue) => void;
  /** The trigger's label and the editor's name. Default "Fill". */
  label?: string;
  /** Show the editor in place instead of from a trigger. */
  variant?: "popover" | "inline";
  swatches?: string[];
  className?: string;
}

const DEFAULT_FILL: FillValue = { type: "solid", color: "#2745f5" };

export function FillPicker({ value: controlled, defaultValue = DEFAULT_FILL, onChange, label = "Fill", variant = "popover", swatches = DEFAULT_COLOR_SWATCHES, className }: FillPickerProps) {
  const [uncontrolled, setUncontrolled] = useState<FillValue>(defaultValue);
  const value = controlled ?? uncontrolled;
  const set = (next: FillValue) => {
    setUncontrolled(next);
    onChange?.(next);
  };

  const editor = <FillEditor value={value} onChange={set} swatches={swatches} />;

  if (variant === "inline") {
    return (
      <div role="group" aria-label={label} className={cx("w-fit", className)}>
        {editor}
      </div>
    );
  }

  return (
    <DialogTrigger>
      <AriaButton
        className={cx(
          "press-motion inline-flex h-control-md cursor-pointer items-center gap-2 rounded-control-md border border-line-field bg-surface ps-1.5 pe-2 text-body-md-strong text-fg",
          "data-[hovered]:bg-surface-hover",
          focusRing,
          className,
        )}
      >
        <FillSwatch fill={value} className="size-6 rounded-control-xs" />
        <span>{label}</span>
        <span className="text-body-sm text-fg-tertiary capitalize">{value.type}</span>
        <ChevronDownSmall aria-hidden className="size-4 text-fg-secondary" />
      </AriaButton>
      <Popover aria-label={label} placement="bottom start" showArrow={false}>
        {editor}
      </Popover>
    </DialogTrigger>
  );
}

/** A swatch that shows any fill, with a checkerboard under translucent colours. */
export function FillSwatch({ fill, className }: { fill: FillValue; className?: string }) {
  return (
    <span
      aria-hidden
      className={cx("relative inline-block shrink-0 overflow-hidden shadow-[inset_0_0_0_1px_rgb(10_13_18/0.1)]", className)}
      style={{ background: fillToCss(fill) }}
    />
  );
}

/** The editor on its own: the kind switch and the matching controls. */
export function FillEditor({ value, onChange, swatches = DEFAULT_COLOR_SWATCHES }: { value: FillValue; onChange: (value: FillValue) => void; swatches?: string[] }) {
  // Remember each kind's last settings, so switching kinds and back loses nothing.
  const memory = useRef<Partial<Record<FillValue["type"], FillValue>>>({ [value.type]: value });
  memory.current[value.type] = value;
  const lastColor = value.type === "solid" ? value.color : value.type === "gradient" ? value.from : "#2745f5";

  const switchTo = (type: FillValue["type"]) => {
    if (type === value.type) return;
    const kept = memory.current[type];
    if (kept) return onChange(kept);
    if (type === "solid") onChange({ type: "solid", color: lastColor });
    else if (type === "gradient") onChange({ type: "gradient", kind: "linear", angle: 135, from: lastColor, to: "#7c3aed" });
    else onChange({ type: "image", url: "", fit: "cover" });
  };

  return (
    <div className="flex w-60 flex-col gap-3">
      <SegmentedControl
        aria-label="Fill type"
        selectedKeys={[value.type]}
        onSelectionChange={(keys: Set<Key>) => {
          const next = [...keys][0];
          if (next) switchTo(next as FillValue["type"]);
        }}
        className="grid w-full grid-cols-3"
      >
        <SegmentedControlItem id="solid">Solid</SegmentedControlItem>
        <SegmentedControlItem id="gradient">Gradient</SegmentedControlItem>
        <SegmentedControlItem id="image">Image</SegmentedControlItem>
      </SegmentedControl>

      <div key={value.type} className="animate-reveal">
        {value.type === "solid" && (
          <AriaColorPicker value={value.color} onChange={(color) => onChange({ type: "solid", color: color.toString("hex") })}>
            <ColorEditor swatches={swatches} className="w-full" />
          </AriaColorPicker>
        )}
        {value.type === "gradient" && <GradientControls value={value} onChange={onChange} />}
        {value.type === "image" && <ImageControls value={value} onChange={onChange} />}
      </div>
    </div>
  );
}

function GradientControls({ value, onChange }: { value: Extract<FillValue, { type: "gradient" }>; onChange: (value: FillValue) => void }) {
  return (
    <div className="flex flex-col gap-3">
      <FillSwatch fill={value} className="h-24 w-full rounded-control-md" />
      <SegmentedControl
        aria-label="Gradient shape"
        variant="plain"
        selectedKeys={[value.kind]}
        onSelectionChange={(keys: Set<Key>) => {
          const kind = [...keys][0] as "linear" | "radial" | undefined;
          if (kind) onChange({ ...value, kind });
        }}
      >
        <SegmentedControlItem id="linear">Linear</SegmentedControlItem>
        <SegmentedControlItem id="radial">Radial</SegmentedControlItem>
      </SegmentedControl>
      <div className="flex items-center justify-between gap-3">
        <Stop label="Start" color={value.from} onChange={(from) => onChange({ ...value, from })} />
        <span aria-hidden className="h-2 flex-1 rounded-full" style={{ background: `linear-gradient(90deg, ${value.from}, ${value.to})` }} />
        <Stop label="End" color={value.to} onChange={(to) => onChange({ ...value, to })} />
      </div>
      {value.kind === "linear" && (
        <Slider label="Angle" minValue={0} maxValue={360} value={value.angle} onChange={(angle) => onChange({ ...value, angle })} formatValue={(angle) => `${angle}°`} />
      )}
    </div>
  );
}

function Stop({ label, color, onChange }: { label: string; color: string; onChange: (color: string) => void }) {
  return (
    <span className="flex items-center gap-1.5">
      <ColorWell aria-label={`${label} colour`} value={color} onChange={(next) => onChange(next.toString("hex"))} wellClassName="size-7" showReadouts={false} />
      <span className="font-mono text-caption text-fg-secondary uppercase">{color.replace("#", "")}</span>
    </span>
  );
}

function ImageControls({ value, onChange }: { value: Extract<FillValue, { type: "image" }>; onChange: (value: FillValue) => void }) {
  const input = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState(false);
  const owned = useRef<string | null>(null);
  useEffect(() => () => {
    if (owned.current) URL.revokeObjectURL(owned.current);
  }, []);

  const take = (file: File | undefined) => {
    if (!file || !file.type.startsWith("image/")) return;
    if (owned.current) URL.revokeObjectURL(owned.current);
    const url = URL.createObjectURL(file);
    owned.current = url;
    onChange({ ...value, url, name: file.name });
  };

  let body: ReactNode;
  if (value.url) {
    body = (
      <div className="flex flex-col gap-3">
        <FillSwatch fill={value} className="h-32 w-full rounded-control-md bg-sunken" />
        <div className="flex items-center gap-2">
          <span className="min-w-0 flex-1 truncate text-body-sm text-fg-secondary" title={value.name}>
            {value.name ?? "Image"}
          </span>
          <AriaButton
            aria-label="Remove image"
            onPress={() => onChange({ ...value, url: "", name: undefined })}
            className={cx("press-icon flex size-7 cursor-pointer items-center justify-center rounded-control-sm text-icon-secondary data-[hovered]:bg-surface-hover data-[hovered]:text-fg", focusRing)}
          >
            <TrashIcon aria-hidden className="size-4" />
          </AriaButton>
        </div>
        <SegmentedControl
          aria-label="Image fit"
          variant="plain"
          selectedKeys={[value.fit]}
          onSelectionChange={(keys: Set<Key>) => {
            const fit = [...keys][0] as "cover" | "contain" | undefined;
            if (fit) onChange({ ...value, fit });
          }}
        >
          <SegmentedControlItem id="cover">Cover</SegmentedControlItem>
          <SegmentedControlItem id="contain">Contain</SegmentedControlItem>
        </SegmentedControl>
      </div>
    );
  } else {
    body = (
      <button
        type="button"
        onClick={() => input.current?.click()}
        onDragOver={(event) => {
          event.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(event) => {
          event.preventDefault();
          setDragOver(false);
          take(event.dataTransfer.files?.[0]);
        }}
        className={cx(
          "flex h-32 w-full cursor-pointer flex-col items-center justify-center gap-2 rounded-control-md border border-dashed bg-sunken text-center",
          "transition-colors duration-(--ds-motion-duration-moderate) ease-out",
          dragOver ? "border-focus bg-accent-600/5" : "border-line-hover hover:border-accent-600",
          focusRing,
        )}
      >
        <ImagePlusIcon aria-hidden className="size-6 text-icon-secondary" />
        <span className="text-body-sm-strong text-fg">Upload an image</span>
        <span className="text-caption text-fg-tertiary">or drop one here</span>
      </button>
    );
  }

  return (
    <>
      <input ref={input} type="file" accept="image/*" className="sr-only" tabIndex={-1} aria-label="Choose an image" onChange={(event) => take(event.target.files?.[0])} />
      {body}
    </>
  );
}
