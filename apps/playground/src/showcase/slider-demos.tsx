import { useState } from "react";
import type { ReactNode } from "react";
import { Badge, IconButton, RangeSlider, Slider, VolumeIcon } from "@agenticuix/react";

/** One labelled variant in the gallery. */
function Variant({ name, children, className }: { name: string; children: ReactNode; className?: string }) {
  return (
    <div className={className ?? "flex flex-col gap-4"}>
      <span className="text-eyebrow uppercase text-fg-secondary">{name}</span>
      {children}
    </div>
  );
}

const VOLUME_MARKS = [
  { value: 0, label: "Off" },
  { value: 33, label: "Quiet" },
  { value: 66, label: "Loud" },
  { value: 100, label: "Max" },
];

const usd = { style: "currency", currency: "USD", maximumFractionDigits: 0 } as const;

function ControlledSlider() {
  const [value, setValue] = useState(40);
  return (
    <div className="flex flex-col gap-3">
      <Slider label="Brightness" value={value} onChange={setValue} />
      <span className="text-body-sm text-fg-secondary tabular-nums">Current value: {value}</span>
    </div>
  );
}

/** Compact preview for the index card. */
export function SliderPreview() {
  return (
    <div className="flex w-64 flex-col gap-6">
      <Slider label="Volume" defaultValue={62} />
      <RangeSlider label="Price" defaultValue={[20, 80]} />
    </div>
  );
}

/** Every variant, for the detail page. */
export function SliderGallery() {
  return (
    <div className="grid w-full max-w-3xl gap-x-12 gap-y-10 sm:grid-cols-2">
      <Variant name="Default">
        <Slider label="Volume" defaultValue={30} />
      </Variant>
      <Variant name="Steps">
        <Slider label="Volume" defaultValue={30} step={10} showSteps />
      </Variant>
      <Variant name="Marks">
        <Slider label="Volume" defaultValue={33} marks={VOLUME_MARKS} />
      </Variant>
      <Variant name="Steps and marks">
        <Slider
          label="Opacity"
          defaultValue={0.6}
          minValue={0}
          maxValue={1}
          step={0.1}
          showSteps
          marks={[0, 0.5, 1]}
          formatOptions={{ style: "percent" }}
        />
      </Variant>
      <Variant name="Range">
        <RangeSlider label="Price" defaultValue={[25, 75]} formatOptions={usd} />
      </Variant>
      <Variant name="Range with steps and marks">
        <RangeSlider
          label="Budget"
          defaultValue={[200, 600]}
          maxValue={1000}
          step={100}
          showSteps
          marks={[0, 250, 500, 750, 1000]}
          formatOptions={usd}
        />
      </Variant>
      <Variant name="Sizes">
        <Slider label="Small" size="sm" defaultValue={40} />
        <Slider label="Medium" size="md" defaultValue={55} />
        <Slider label="Large" size="lg" defaultValue={70} />
      </Variant>
      <Variant name="Disabled">
        <Slider label="Volume" defaultValue={45} isDisabled />
        <RangeSlider label="Price" defaultValue={[30, 70]} isDisabled />
      </Variant>
      <Variant name="Controlled">
        <ControlledSlider />
      </Variant>
      <Variant name="Custom value format">
        <Slider label="Donation" defaultValue={50} maxValue={500} step={5} formatOptions={usd} />
        <Slider label="Speed" defaultValue={1.25} minValue={0.5} maxValue={2} step={0.25} formatValue={(v) => `${v}×`} marks={[0.5, 1, 1.5, 2]} />
      </Variant>
      <Variant name="Custom output">
        <Slider
          label="Storage"
          defaultValue={64}
          maxValue={256}
          step={16}
          renderValue={([v]) => (
            <Badge color={v! > 192 ? "primary" : "neutral"}>{v} GB</Badge>
          )}
        />
      </Variant>
      <Variant name="Custom styles">
        <Slider
          label="Health"
          defaultValue={80}
          classNames={{ fill: "bg-status-success-solid", thumb: "bg-status-success-solid", output: "text-status-success-text" }}
        />
      </Variant>
      <Variant name="Line">
        <Slider label="Volume" variant="line" defaultValue={30} />
        <Slider label="Zoom" variant="line" thumb="bar" defaultValue={60} step={10} showSteps />
        <RangeSlider label="Price" variant="line" defaultValue={[25, 75]} formatOptions={usd} marks={[0, 50, 100]} />
      </Variant>
      <Variant name="Fits its space">
        {/* No variant set: the narrow columns turn to the line by themselves. */}
        <div className="flex flex-col gap-6">
          <Slider label="Wide column" defaultValue={60} />
          <div className="grid grid-cols-3 gap-4">
            <Slider label="Red" defaultValue={40} />
            <Slider label="Green" defaultValue={65} />
            <Slider label="Blue" defaultValue={80} />
          </div>
        </div>
      </Variant>
      <Variant name="In a low row">
        <div className="flex h-10 items-center gap-2 rounded-control-md border border-line bg-surface ps-1 pe-3">
          <IconButton aria-label="Mute" icon={VolumeIcon} variant="ghost" size="sm" />
          <Slider aria-label="Volume" thumbLabel="Volume" variant="line" size="sm" showValue={false} defaultValue={45} className="flex-1" />
        </div>
      </Variant>
      <Variant name="Vertical" className="flex flex-col gap-4 sm:col-span-2">
        <div className="flex flex-wrap items-stretch gap-12">
          <Slider label="Bass" orientation="vertical" defaultValue={40} />
          <Slider label="Mid" orientation="vertical" defaultValue={65} step={10} showSteps />
          <Slider label="Volume" orientation="vertical" defaultValue={33} marks={VOLUME_MARKS} />
          <RangeSlider label="Band" orientation="vertical" defaultValue={[20, 70]} step={10} showSteps marks={[0, 50, 100]} />
          <Slider label="Off" orientation="vertical" defaultValue={50} isDisabled />
          <Slider label="Line" orientation="vertical" variant="line" defaultValue={55} />
        </div>
      </Variant>
    </div>
  );
}
