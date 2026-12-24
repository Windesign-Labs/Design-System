"use client";

import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent as ReactPointerEvent, type ReactNode } from "react";
import { Button as AriaButton, ColorField as AriaColorField, ColorPicker as AriaColorPicker, DialogTrigger, Group, Input, parseColor } from "react-aria-components";
import type { Key } from "react-aria-components";
import { ChevronDownSmall } from "../../icons/chevrons";
import { EyedropperIcon } from "../../icons/generated/eyedropper";
import { ImagePlusIcon } from "../../icons/generated/image-plus";
import { MinusIcon } from "../../icons/generated/minus";
import { PlusIcon } from "../../icons/generated/plus";
import { RotateRightIcon } from "../../icons/generated/rotate-right";
import { SwapHorizontalIcon } from "../../icons/generated/swap-horizontal";
import { TrashIcon } from "../../icons/generated/trash";
import { focusRing } from "../../recipes/focus-ring";
import { cx } from "../../utils/cx";
import { Popover } from "../popover/popover";
import { SegmentedControl, SegmentedControlItem } from "../segmented-control/segmented-control";
import { Select, SelectItem } from "../select/select";
import { ColorArea, ColorSlider, ColorSwatchPicker, ColorSwatchPickerItem, DEFAULT_COLOR_SWATCHES } from "./color-picker";

/**
 * FillPicker: a fill panel in the shape designers know from design tools.
 *
 *   Custom     a row of fill types (solid, linear, radial, angular, image),
 *              then the colour editor: a saturation area, an eyedropper with
 *              hue and opacity rails, and the value as Hex, RGB or HSL with
 *              its opacity. Gradients add a stop bar above the editor (drag
 *              a stop, click the bar to add one) and a list of stops below.
 *              "On this page" swatches sit at the bottom.
 *   Libraries  named colour styles to apply in one click.
 *
 * The value is a small object; `fillToCss` turns it into a CSS `background`.
 * Colours are kept as 8-digit hex, so opacity travels with them. An uploaded
 * image is an object URL: upload it yourself in `onChange` to keep it.
 */

export interface FillStop {
  color: string;
  /** 0 to 100, along the gradient. */
  position: number;
}

export type FillValue =
  | { type: "solid"; color: string }
  | { type: "gradient"; kind: "linear" | "radial" | "angular"; angle: number; stops: FillStop[] }
  | { type: "image"; url: string; name?: string; fit: "fill" | "fit" | "tile" };

export interface FillLibrary {
  name: string;
  colors: { name: string; value: string }[];
}

const sortStops = (stops: FillStop[]) => [...stops].sort((a, b) => a.position - b.position);
const stopList = (stops: FillStop[]) => sortStops(stops).map((s) => `${s.color} ${Math.round(s.position)}%`).join(", ");

export function fillToCss(fill: FillValue): string {
  if (fill.type === "solid") return fill.color;
  if (fill.type === "gradient") {
    if (fill.kind === "radial") return `radial-gradient(circle, ${stopList(fill.stops)})`;
    if (fill.kind === "angular") return `conic-gradient(from ${fill.angle}deg, ${stopList(fill.stops)})`;
    return `linear-gradient(${fill.angle}deg, ${stopList(fill.stops)})`;
  }
  if (!fill.url) return "transparent";
  if (fill.fit === "tile") return `url("${fill.url}") repeat`;
  return `center / ${fill.fit === "fit" ? "contain" : "cover"} no-repeat url("${fill.url}")`;
}

export const DEFAULT_FILL_LIBRARIES: FillLibrary[] = [
  {
    name: "Accent",
    colors: [
      { name: "Cobalt 600", value: "#2745f5ff" },
      { name: "Cobalt 500", value: "#4a66f7ff" },
      { name: "Cobalt 300", value: "#9eaefbff" },
      { name: "Cobalt 100", value: "#e3e8feff" },
    ],
  },
  {
    name: "Neutral",
    colors: [
      { name: "Ink", value: "#0a0d12ff" },
      { name: "Slate", value: "#535862ff" },
      { name: "Mist", value: "#e9eaebff" },
      { name: "Paper", value: "#ffffffff" },
    ],
  },
  {
    name: "Status",
    colors: [
      { name: "Success", value: "#079455ff" },
      { name: "Warning", value: "#dc6803ff" },
      { name: "Danger", value: "#d92d20ff" },
    ],
  },
];

export interface FillPickerProps {
  value?: FillValue;
  defaultValue?: FillValue;
  onChange?: (value: FillValue) => void;
  /** The trigger's label and the panel's name. Default "Fill". */
  label?: string;
  /** Show the panel in place instead of from a trigger. */
  variant?: "popover" | "inline";
  /** "On this page" colours. */
  swatches?: string[];
  libraries?: FillLibrary[];
  className?: string;
}

const DEFAULT_FILL: FillValue = { type: "solid", color: "#2745f5ff" };

export function FillPicker({
  value: controlled,
  defaultValue = DEFAULT_FILL,
  onChange,
  label = "Fill",
  variant = "popover",
  swatches = DEFAULT_COLOR_SWATCHES,
  libraries = DEFAULT_FILL_LIBRARIES,
  className,
}: FillPickerProps) {
  const [uncontrolled, setUncontrolled] = useState<FillValue>(defaultValue);
  const value = controlled ?? uncontrolled;
  const set = (next: FillValue) => {
    setUncontrolled(next);
    onChange?.(next);
  };

  if (variant === "inline") {
    return (
      <div role="group" aria-label={label} className={cx("w-fit rounded-overlay border border-line bg-surface p-3 shadow-raised", className)}>
        <FillEditor value={value} onChange={set} swatches={swatches} libraries={libraries} />
      </div>
    );
  }

  return (
    <DialogTrigger>
      <AriaButton
        className={cx(
          // A field, like Select and ColorPicker: the theme gives every field one hover, a light accent edge and wash.
          "press-motion inline-flex h-control-md cursor-pointer items-center gap-2 rounded-control-md bg-surface ps-1.5 pe-2 text-body-md-strong text-fg shadow-raised ring ring-inset ring-line-field",
          "data-[hovered]:ring-line-field-hover",
          focusRing,
          className,
        )}
      >
        <FillSwatch fill={value} className="size-6 rounded-control-xs" />
        <span>{label}</span>
        <span className="text-body-sm text-fg-tertiary">{fillName(value)}</span>
        <ChevronDownSmall aria-hidden className="size-4 text-fg-secondary" />
      </AriaButton>
      <Popover aria-label={label} placement="bottom start" showArrow={false}>
        <FillEditor value={value} onChange={set} swatches={swatches} libraries={libraries} />
      </Popover>
    </DialogTrigger>
  );
}

function fillName(fill: FillValue) {
  if (fill.type === "solid") return fill.color.slice(1, 7).toUpperCase();
  if (fill.type === "gradient") return { linear: "Linear", radial: "Radial", angular: "Angular" }[fill.kind];
  return "Image";
}

/** A swatch that shows any fill, over a checkerboard so transparency reads. */
export function FillSwatch({ fill, className }: { fill: FillValue; className?: string }) {
  return (
    <span aria-hidden className={cx("bg-checker relative inline-block shrink-0 overflow-hidden", className)}>
      <span className="absolute inset-0 shadow-[inset_0_0_0_1px_rgb(10_13_18/0.1)]" style={{ background: fillToCss(fill), borderRadius: "inherit" }} />
    </span>
  );
}

/* ------------------------------------------------------------------ editor */

type TypeKey = "solid" | "linear" | "radial" | "angular" | "image";
const typeOf = (fill: FillValue): TypeKey => (fill.type === "gradient" ? fill.kind : fill.type);

const TYPE_LABEL: Record<TypeKey, string> = { solid: "Solid", linear: "Linear gradient", radial: "Radial gradient", angular: "Angular gradient", image: "Image" };
const TYPE_PREVIEW: Record<Exclude<TypeKey, "image">, string> = {
  solid: "currentColor",
  linear: "linear-gradient(135deg, currentColor, transparent)",
  radial: "radial-gradient(circle, currentColor, transparent 75%)",
  angular: "conic-gradient(currentColor, transparent)",
};

/** Tiny previews of each fill type, used as the type row's icons. */
function typeIcon(type: TypeKey) {
  if (type === "image") return ImagePlusIcon;
  return function TypeIcon({ className }: { className?: string }) {
    return <span aria-hidden className={cx("inline-block rounded-control-xs ring-1 ring-current ring-inset", className)} style={{ background: TYPE_PREVIEW[type] }} />;
  };
}
const TYPE_ICONS = Object.fromEntries((Object.keys(TYPE_LABEL) as TypeKey[]).map((t) => [t, typeIcon(t)])) as Record<TypeKey, ReturnType<typeof typeIcon>>;

const DEFAULT_STOPS = (color: string): FillStop[] => [
  { color, position: 0 },
  { color: "#7c3aedff", position: 100 },
];

export function FillEditor({
  value,
  onChange,
  swatches = DEFAULT_COLOR_SWATCHES,
  libraries = DEFAULT_FILL_LIBRARIES,
}: {
  value: FillValue;
  onChange: (value: FillValue) => void;
  swatches?: string[];
  libraries?: FillLibrary[];
}) {
  const [tab, setTab] = useState<"custom" | "libraries">("custom");
  const [activeStop, setActiveStop] = useState(0);
  // Each kind keeps its last settings, so switching away and back loses nothing.
  const memory = useRef<Partial<Record<TypeKey, FillValue>>>({});
  memory.current[typeOf(value)] = value;

  const stops = value.type === "gradient" ? value.stops : null;
  const stopIndex = stops ? Math.min(activeStop, stops.length - 1) : 0;
  const activeColor = value.type === "solid" ? value.color : stops ? stops[stopIndex]!.color : "#2745f5ff";

  const setColor = (color: string) => {
    if (value.type === "solid") onChange({ type: "solid", color });
    else if (value.type === "gradient") onChange({ ...value, stops: value.stops.map((s, i) => (i === stopIndex ? { ...s, color } : s)) });
    else onChange({ type: "solid", color });
  };

  const switchTo = (type: TypeKey) => {
    if (type === typeOf(value)) return;
    const kept = memory.current[type];
    if (kept) return onChange(kept);
    if (type === "solid") return onChange({ type: "solid", color: activeColor });
    if (type === "image") return onChange({ type: "image", url: "", fit: "fill" });
    if (value.type === "gradient") return onChange({ ...value, kind: type });
    onChange({ type: "gradient", kind: type, angle: 90, stops: DEFAULT_STOPS(activeColor) });
  };

  return (
    <div className="flex w-62 flex-col gap-3">
      <SegmentedControl aria-label="Source" variant="plain" selectedKeys={[tab]} onSelectionChange={(keys) => setTab(([...keys][0] as "custom" | "libraries") ?? "custom")}>
        <SegmentedControlItem id="custom">Custom</SegmentedControlItem>
        <SegmentedControlItem id="libraries">Libraries</SegmentedControlItem>
      </SegmentedControl>

      {tab === "libraries" ? (
        <LibraryList libraries={libraries} current={activeColor} onPick={setColor} />
      ) : (
        <>
          <SegmentedControl aria-label="Fill type" selectedKeys={[typeOf(value)]} onSelectionChange={(keys: Set<Key>) => keys.size && switchTo([...keys][0] as TypeKey)} fill>
            {(Object.keys(TYPE_LABEL) as TypeKey[]).map((type) => (
              <SegmentedControlItem key={type} id={type} icon={TYPE_ICONS[type]} tooltip={TYPE_LABEL[type]} />
            ))}
          </SegmentedControl>

          {value.type === "image" ? (
            <ImageControls value={value} onChange={onChange} />
          ) : (
            <div key={value.type} className="flex flex-col gap-3 animate-reveal">
              {value.type === "gradient" && (
                <GradientBar value={value} active={stopIndex} onActive={setActiveStop} onChange={onChange} />
              )}
              <AriaColorPicker value={activeColor} onChange={(color) => setColor(color.toString("hexa"))}>
                <ColorArea colorSpace="hsb" xChannel="saturation" yChannel="brightness" className="aspect-auto h-44 rounded-control-md" />
                <div className="mt-3 flex items-center gap-2.5">
                  <Eyedropper onPick={setColor} />
                  <div className="flex min-w-0 flex-1 flex-col gap-2">
                    <ColorSlider colorSpace="hsb" channel="hue" aria-label="Hue" />
                    <ColorSlider colorSpace="hsb" channel="alpha" aria-label="Opacity" />
                  </div>
                </div>
                <ValueRow />
              </AriaColorPicker>
              {value.type === "gradient" && <StopList value={value} active={stopIndex} onActive={setActiveStop} onChange={onChange} />}
            </div>
          )}

          {value.type !== "image" && swatches.length > 0 && (
            <div className="flex flex-col gap-2 border-t border-line pt-3">
              <span className="text-caption-strong text-fg-secondary">On this page</span>
              <AriaColorPicker value={activeColor} onChange={(color) => setColor(color.toString("hexa"))}>
                <ColorSwatchPicker aria-label="Colours on this page" className="gap-1">
                  {swatches.map((color) => (
                    <ColorSwatchPickerItem key={color} color={color} />
                  ))}
                </ColorSwatchPicker>
              </AriaColorPicker>
            </div>
          )}
        </>
      )}
    </div>
  );
}

/* ------------------------------------------------------------ value row */

const FIELD = cx(
  "flex h-control-sm min-w-0 items-center rounded-control-sm bg-sunken ring ring-inset ring-transparent",
  "transition-[box-shadow,background-color] duration-(--ds-motion-duration-moderate) ease-out",
  "data-[hovered]:ring-line-field data-[focus-within]:bg-surface data-[focus-within]:ring-emphasis data-[focus-within]:ring-focus",
);
const INPUT = "w-full min-w-0 bg-transparent px-2 font-mono text-caption text-fg tabular-nums uppercase outline-none";

type Format = "hex" | "rgb" | "hsl";

/** The value as Hex, RGB or HSL, plus opacity: joined fields like a design tool's. */
function ValueRow() {
  const [format, setFormat] = useState<Format>("hex");
  return (
    <div className="mt-3 flex items-center gap-1.5">
      <Select aria-label="Colour format" size="sm" selectedKey={format} onSelectionChange={(key) => key && setFormat(key as Format)} className="w-18 shrink-0" triggerClassName="px-2 text-caption-strong">
        <SelectItem id="hex">Hex</SelectItem>
        <SelectItem id="rgb">RGB</SelectItem>
        <SelectItem id="hsl">HSL</SelectItem>
      </Select>
      <div className="flex min-w-0 flex-1 gap-px overflow-hidden rounded-control-sm">
        {format === "hex" ? (
          <ChannelField aria-label="Hex" className="flex-1" />
        ) : format === "rgb" ? (
          (["red", "green", "blue"] as const).map((c) => <ChannelField key={c} channel={c} colorSpace="rgb" aria-label={c} className="flex-1" />)
        ) : (
          (["hue", "saturation", "lightness"] as const).map((c) => <ChannelField key={c} channel={c} colorSpace="hsl" aria-label={c} className="flex-1" />)
        )}
        <ChannelField channel="alpha" aria-label="Opacity" className="w-14 shrink-0" />
      </div>
    </div>
  );
}

function ChannelField({ className, suffix, ...props }: { channel?: "red" | "green" | "blue" | "hue" | "saturation" | "lightness" | "alpha"; colorSpace?: "rgb" | "hsl"; "aria-label": string; className?: string; suffix?: string }) {
  return (
    <AriaColorField {...props} className={className}>
      <Group className={cx(FIELD, "rounded-none")}>
        <Input dir="ltr" className={INPUT} />
        {suffix && <span className="pe-2 font-mono text-caption text-fg-tertiary">{suffix}</span>}
      </Group>
    </AriaColorField>
  );
}

/* --------------------------------------------------------------- eyedropper */

interface EyeDropperApi {
  open(): Promise<{ sRGBHex: string }>;
}

function Eyedropper({ onPick }: { onPick: (color: string) => void }) {
  const [supported, setSupported] = useState(false);
  useEffect(() => setSupported(typeof window !== "undefined" && "EyeDropper" in window), []);
  return (
    <AriaButton
      aria-label="Pick a colour from the screen"
      isDisabled={!supported}
      onPress={async () => {
        try {
          const Ctor = (window as unknown as { EyeDropper: new () => EyeDropperApi }).EyeDropper;
          const { sRGBHex } = await new Ctor().open();
          onPick(parseColor(sRGBHex).toString("hexa"));
        } catch {
          /* Cancelled. */
        }
      }}
      className={cx(TOOL, "size-8")}
    >
      <EyedropperIcon aria-hidden className="size-4.5" />
    </AriaButton>
  );
}

const TOOL = cx(
  "press-icon flex shrink-0 cursor-pointer items-center justify-center rounded-control-sm text-icon-secondary",
  "data-[hovered]:bg-surface-hover data-[hovered]:text-fg data-[disabled]:cursor-not-allowed data-[disabled]:opacity-40",
  focusRing,
);

/* ---------------------------------------------------------------- gradient */

type Gradient = Extract<FillValue, { type: "gradient" }>;

/** The gradient with its stops: drag a stop along the bar, click the bar to add one, arrows nudge, Delete removes. */
function GradientBar({ value, active, onActive, onChange }: { value: Gradient; active: number; onActive: (i: number) => void; onChange: (v: FillValue) => void }) {
  const bar = useRef<HTMLDivElement>(null);
  const drag = useRef<number | null>(null);

  const posAt = (clientX: number) => {
    const rect = bar.current!.getBoundingClientRect();
    return Math.round(Math.max(0, Math.min(100, ((clientX - rect.left) / rect.width) * 100)));
  };
  const move = (i: number, position: number) => onChange({ ...value, stops: value.stops.map((s, j) => (j === i ? { ...s, position } : s)) });
  const remove = (i: number) => {
    if (value.stops.length <= 2) return;
    onChange({ ...value, stops: value.stops.filter((_, j) => j !== i) });
    onActive(Math.max(0, i - 1));
  };

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center gap-1">
        <span className="me-auto text-caption-strong text-fg-secondary">{TYPE_LABEL[value.kind]}</span>
        {value.kind !== "radial" && (
          <AngleField angle={value.angle} onChange={(angle) => onChange({ ...value, angle })} />
        )}
        {value.kind !== "radial" && (
          <AriaButton aria-label="Rotate 90°" onPress={() => onChange({ ...value, angle: (value.angle + 90) % 360 })} className={cx(TOOL, "size-7")}>
            <RotateRightIcon aria-hidden className="size-4" />
          </AriaButton>
        )}
        <AriaButton aria-label="Flip the gradient" onPress={() => onChange({ ...value, stops: value.stops.map((s) => ({ ...s, position: 100 - s.position })) })} className={cx(TOOL, "size-7")}>
          <SwapHorizontalIcon aria-hidden className="size-4" />
        </AriaButton>
      </div>
      <div
        ref={bar}
        className="bg-checker relative mx-1.5 h-6 cursor-copy rounded-control-xs"
        onPointerDown={(event) => {
          if (event.target !== event.currentTarget) return;
          const position = posAt(event.clientX);
          const stops = [...value.stops, { color: value.stops[active]?.color ?? "#000000ff", position }];
          onChange({ ...value, stops });
          onActive(stops.length - 1);
        }}
      >
        <span aria-hidden className="pointer-events-none absolute inset-0 rounded-[inherit] shadow-[inset_0_0_0_1px_rgb(10_13_18/0.1)]" style={{ background: `linear-gradient(90deg, ${stopList(value.stops)})` }} />
        {value.stops.map((stop, i) => (
          <button
            key={i}
            type="button"
            aria-label={`Stop ${i + 1}, ${Math.round(stop.position)}%`}
            onPointerDown={(event: ReactPointerEvent<HTMLButtonElement>) => {
              event.preventDefault();
              event.currentTarget.setPointerCapture(event.pointerId);
              event.currentTarget.focus();
              drag.current = i;
              onActive(i);
            }}
            onPointerMove={(event) => drag.current === i && move(i, posAt(event.clientX))}
            onPointerUp={() => (drag.current = null)}
            onKeyDown={(event: KeyboardEvent<HTMLButtonElement>) => {
              const step = event.shiftKey ? 10 : 1;
              if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
                event.preventDefault();
                move(i, Math.max(0, Math.min(100, stop.position + (event.key === "ArrowRight" ? step : -step))));
              } else if (event.key === "Delete" || event.key === "Backspace") {
                event.preventDefault();
                remove(i);
              }
            }}
            className={cx(
              "absolute top-1/2 h-[calc(100%+8px)] w-3.5 -translate-x-1/2 -translate-y-1/2 cursor-grab rounded-control-xs border-2 border-white shadow-raised outline-none active:cursor-grabbing",
              "transition-[box-shadow,scale] duration-(--ds-motion-duration-base) ease-out motion-reduce:transition-none",
              i === active ? "z-10 scale-110 ring-2 ring-accent-600" : "ring-1 ring-black/20",
              "focus-visible:ring-2 focus-visible:ring-focus",
            )}
            style={{ left: `${stop.position}%`, background: stop.color } as CSSProperties}
          />
        ))}
      </div>
    </div>
  );
}

function AngleField({ angle, onChange }: { angle: number; onChange: (angle: number) => void }) {
  const [text, setText] = useState(String(angle));
  useEffect(() => setText(String(angle)), [angle]);
  const commit = () => {
    const n = Number.parseFloat(text);
    if (Number.isFinite(n)) onChange(((Math.round(n) % 360) + 360) % 360);
    else setText(String(angle));
  };
  return (
    <label className={cx(FIELD, "h-7 w-15")}>
      <span className="sr-only">Angle</span>
      <input
        value={text}
        inputMode="numeric"
        onChange={(event) => setText(event.target.value)}
        onBlur={commit}
        onKeyDown={(event) => event.key === "Enter" && commit()}
        className={cx(INPUT, "pe-0 text-end")}
      />
      <span className="pe-2 font-mono text-caption text-fg-tertiary">°</span>
    </label>
  );
}

/** Each stop as a row: position, colour, opacity, remove. The selected row is the one the editor changes. */
function StopList({ value, active, onActive, onChange }: { value: Gradient; active: number; onActive: (i: number) => void; onChange: (v: FillValue) => void }) {
  const update = (i: number, patch: Partial<FillStop>) => onChange({ ...value, stops: value.stops.map((s, j) => (j === i ? { ...s, ...patch } : s)) });
  const order = value.stops.map((s, i) => ({ s, i })).sort((a, b) => a.s.position - b.s.position);
  return (
    <div className="flex flex-col gap-1 border-t border-line pt-3">
      <div className="flex items-center justify-between">
        <span className="text-caption-strong text-fg-secondary">Stops</span>
        <AriaButton
          aria-label="Add a stop"
          onPress={() => {
            const stops = [...value.stops, { color: value.stops[active]?.color ?? "#000000ff", position: 50 }];
            onChange({ ...value, stops });
            onActive(stops.length - 1);
          }}
          className={cx(TOOL, "size-7")}
        >
          <PlusIcon aria-hidden className="size-4" />
        </AriaButton>
      </div>
      {order.map(({ s, i }) => (
        <div
          key={i}
          className={cx(
            "flex items-center gap-1.5 rounded-control-sm p-1 transition-colors duration-(--ds-motion-duration-moderate) ease-out",
            i === active ? "bg-accent-600/8" : "hover:bg-surface-hover",
          )}
          onPointerDown={() => onActive(i)}
        >
          <PercentInput value={s.position} label={`Stop ${i + 1} position`} onChange={(position) => update(i, { position })} />
          <button type="button" aria-label={`Edit stop ${i + 1}`} onClick={() => onActive(i)} className={cx("bg-checker relative size-6 shrink-0 cursor-pointer overflow-hidden rounded-control-xs", focusRing)}>
            <span className="absolute inset-0 shadow-[inset_0_0_0_1px_rgb(10_13_18/0.1)]" style={{ background: s.color }} />
          </button>
          <span className="min-w-0 flex-1 font-mono text-caption text-fg uppercase">{s.color.slice(1, 7)}</span>
          <span className="w-10 text-end font-mono text-caption text-fg-secondary tabular-nums">{Math.round((parseInt(s.color.slice(7, 9) || "ff", 16) / 255) * 100)}%</span>
          <AriaButton
            aria-label={`Remove stop ${i + 1}`}
            isDisabled={value.stops.length <= 2}
            onPress={() => {
              onChange({ ...value, stops: value.stops.filter((_, j) => j !== i) });
              onActive(0);
            }}
            className={cx(TOOL, "size-6")}
          >
            <MinusIcon aria-hidden className="size-3.5" />
          </AriaButton>
        </div>
      ))}
    </div>
  );
}

function PercentInput({ value, label, onChange }: { value: number; label: string; onChange: (v: number) => void }) {
  const [text, setText] = useState(String(Math.round(value)));
  useEffect(() => setText(String(Math.round(value))), [value]);
  const commit = () => {
    const n = Number.parseFloat(text);
    if (Number.isFinite(n)) onChange(Math.max(0, Math.min(100, Math.round(n))));
    else setText(String(Math.round(value)));
  };
  return (
    <label className={cx(FIELD, "h-6 w-13 shrink-0")}>
      <span className="sr-only">{label}</span>
      <input value={text} inputMode="numeric" onChange={(e) => setText(e.target.value)} onBlur={commit} onKeyDown={(e) => e.key === "Enter" && commit()} className={cx(INPUT, "pe-0 text-end")} />
      <span className="pe-1.5 font-mono text-caption text-fg-tertiary">%</span>
    </label>
  );
}

/* ---------------------------------------------------------------- libraries */

function LibraryList({ libraries, current, onPick }: { libraries: FillLibrary[]; current: string; onPick: (color: string) => void }) {
  return (
    <div className="flex max-h-96 flex-col gap-3 overflow-y-auto">
      {libraries.map((library) => (
        <div key={library.name} className="flex flex-col gap-0.5">
          <span className="px-1 pb-1 text-caption-strong text-fg-secondary">{library.name}</span>
          {library.colors.map((color) => {
            const selected = color.value.toLowerCase() === current.toLowerCase();
            return (
              <button
                key={color.name}
                type="button"
                aria-pressed={selected}
                onClick={() => onPick(color.value)}
                className={cx(
                  "flex cursor-pointer items-center gap-2.5 rounded-control-sm px-1.5 py-1.5 text-start text-body-sm text-fg",
                  "transition-colors duration-(--ds-motion-duration-moderate) ease-out",
                  selected ? "bg-accent-600/8" : "hover:bg-surface-hover",
                  focusRing,
                )}
              >
                <span aria-hidden className="size-5 shrink-0 rounded-control-xs shadow-[inset_0_0_0_1px_rgb(10_13_18/0.1)]" style={{ background: color.value }} />
                <span className="min-w-0 flex-1 truncate">{color.name}</span>
                <span className="font-mono text-caption text-fg-tertiary uppercase">{color.value.slice(1, 7)}</span>
              </button>
            );
          })}
        </div>
      ))}
    </div>
  );
}

/* -------------------------------------------------------------------- image */

type ImageFill = Extract<FillValue, { type: "image" }>;

function ImageControls({ value, onChange }: { value: ImageFill; onChange: (value: FillValue) => void }) {
  const input = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState(false);
  const owned = useRef<string | null>(null);
  useEffect(
    () => () => {
      if (owned.current) URL.revokeObjectURL(owned.current);
    },
    [],
  );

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
        <SegmentedControl
          aria-label="Image fit"
          selectedKeys={[value.fit]}
          onSelectionChange={(keys: Set<Key>) => keys.size && onChange({ ...value, fit: [...keys][0] as ImageFill["fit"] })}
          fill
        >
          <SegmentedControlItem id="fill">Fill</SegmentedControlItem>
          <SegmentedControlItem id="fit">Fit</SegmentedControlItem>
          <SegmentedControlItem id="tile">Tile</SegmentedControlItem>
        </SegmentedControl>
        <button type="button" onClick={() => input.current?.click()} className={cx("group relative h-44 cursor-pointer overflow-hidden rounded-control-md", focusRing)}>
          <FillSwatch fill={value} className="absolute inset-0 rounded-[inherit]" />
          <span className="absolute inset-x-0 bottom-0 flex items-center justify-center gap-1.5 bg-black/45 py-2 text-caption-strong text-white opacity-0 transition-opacity duration-(--ds-motion-duration-moderate) group-hover:opacity-100 group-focus-visible:opacity-100">
            <ImagePlusIcon aria-hidden className="size-4" /> Replace image
          </span>
        </button>
        <div className="flex items-center gap-2">
          <span className="min-w-0 flex-1 truncate text-body-sm text-fg-secondary" title={value.name}>
            {value.name ?? "Image"}
          </span>
          <AriaButton aria-label="Remove image" onPress={() => onChange({ ...value, url: "", name: undefined })} className={cx(TOOL, "size-7")}>
            <TrashIcon aria-hidden className="size-4" />
          </AriaButton>
        </div>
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
          "flex h-44 w-full cursor-pointer flex-col items-center justify-center gap-2 rounded-control-md border border-dashed bg-sunken text-center",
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
    <div className="flex flex-col animate-reveal">
      <input ref={input} type="file" accept="image/*" className="sr-only" tabIndex={-1} aria-label="Choose an image" onChange={(event) => take(event.target.files?.[0])} />
      {body}
    </div>
  );
}
