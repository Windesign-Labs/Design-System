"use client";

import { Bar, CartesianGrid, ComposedChart, Line, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { ChartCard, ChartTooltip, chartColors, quietAxis, seriesActiveColor, seriesColor, seriesTextColor } from "../shared/chart-card";
import { CHART_ENTER_MS, SeriesLegend, useChartMotion, useSeriesState } from "../shared/chart-kit";

/**
 * Multiple Axes: three measures with three units on one time scale, drawn as
 * two small charts on the same months, so no chart has more than two scales.
 * Rainfall is columns on top; temperature (line, left axis) and pressure
 * (dashed line, right axis) share the chart below. Every axis is titled and
 * takes its measure's colour. The legend hides a measure and its axis.
 */

export type WeatherPoint = { label: string; rain: number; temp: number; pressure: number };

export const MULTI_AXIS_DATA: WeatherPoint[] = [
  { label: "Jan", rain: 49.9, temp: 7.0, pressure: 1016 },
  { label: "Feb", rain: 71.5, temp: 6.9, pressure: 1016 },
  { label: "Mar", rain: 106.4, temp: 9.5, pressure: 1015 },
  { label: "Apr", rain: 129.2, temp: 14.5, pressure: 1015 },
  { label: "May", rain: 144.0, temp: 18.2, pressure: 1012 },
  { label: "Jun", rain: 176.0, temp: 21.5, pressure: 1009 },
  { label: "Jul", rain: 135.6, temp: 25.2, pressure: 1009 },
  { label: "Aug", rain: 148.5, temp: 26.5, pressure: 1010 },
  { label: "Sep", rain: 216.4, temp: 23.3, pressure: 1013 },
  { label: "Oct", rain: 194.1, temp: 18.3, pressure: 1016 },
  { label: "Nov", rain: 95.6, temp: 13.9, pressure: 1018 },
  { label: "Dec", rain: 54.4, temp: 9.6, pressure: 1016 },
];

const SERIES = [
  { key: "rain", label: "Rainfall (mm)", color: 1 },
  { key: "temp", label: "Temperature (°C)", color: 2 },
  { key: "pressure", label: "Pressure (hPa)", color: 3 },
] as const;

/** The two charts share hover: pointing at a month marks it in both. */
const SYNC = "multi-axis";

export interface MultiAxisChartCardProps {
  data?: WeatherPoint[];
  title?: string;
  className?: string;
}

export function MultiAxisChartCard({ data = MULTI_AXIS_DATA, title = "Weather by month", className }: MultiAxisChartCardProps) {
  const motion = useChartMotion();
  const state = useSeriesState(SERIES.map((s) => s.key));
  const rain = data.reduce((s, d) => s + d.rain, 0);
  const tick = (n: number) => ({ fill: seriesTextColor(n), fontSize: 12, fontWeight: 600 });
  const showRain = !state.isHidden("rain");
  const showLines = !state.isHidden("temp") || !state.isHidden("pressure");

  return (
    <ChartCard
      title={title}
      value={`${Math.round(rain)} mm`}
      caption="Rain in the year, with temperature and pressure"
      summary={`${title}: ${data.map((d) => `${d.label} ${d.rain} mm, ${d.temp}°C, ${d.pressure} hPa`).join("; ")}.`}
      plotClassName="h-auto"
      footer={<SeriesLegend items={SERIES.map((s) => ({ key: s.key, label: s.label, swatch: `bg-chart-${s.color}`, dashed: s.key === "pressure" }))} state={state} />}
      className={className}
    >
      <div className="flex flex-col gap-4">
        {showRain && (
          <div className="flex flex-col gap-1.5">
            <p className="text-caption-strong text-fg-secondary">Rainfall, mm</p>
            <div className="h-36">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={data} syncId={SYNC} margin={{ top: 8, right: 44, bottom: 0, left: 0 }}>
                  <CartesianGrid vertical={false} stroke={chartColors.grid} strokeDasharray="3 4" />
                  <XAxis dataKey="label" {...quietAxis} tickMargin={10} />
                  <YAxis {...quietAxis} width={40} tickCount={4} tick={tick(1)} />
                  <Tooltip cursor={{ fill: chartColors.cursor, fillOpacity: 0.25 }} content={(props) => <ChartTooltip {...props} formatValue={(v) => `${v} mm`} />} />
                  <Bar activeBar dataKey="rain" name="Rainfall" fill={seriesColor(1)} fillOpacity={state.opacity("rain") * 0.85} radius={[6, 6, 0, 0]} maxBarSize={28} isAnimationActive={motion.animate} animationDuration={CHART_ENTER_MS} />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}
        {showLines && (
          <div className="flex flex-col gap-1.5">
            <p className="flex justify-between gap-4 text-caption-strong text-fg-secondary">
              <span>{state.isHidden("temp") ? "" : "Temperature, °C"}</span>
              <span>{state.isHidden("pressure") ? "" : "Pressure, hPa"}</span>
            </p>
            <div className="h-36">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={data} syncId={SYNC} margin={{ top: 8, right: 0, bottom: 0, left: 0 }}>
                  <CartesianGrid vertical={false} stroke={chartColors.grid} strokeDasharray="3 4" />
                  <XAxis dataKey="label" {...quietAxis} tickMargin={10} />
                  <YAxis yAxisId="temp" {...quietAxis} width={40} tickCount={4} tick={tick(2)} tickFormatter={(v: number) => `${v}°`} hide={state.isHidden("temp")} />
                  <YAxis yAxisId="pressure" orientation="right" {...quietAxis} width={44} tickCount={4} domain={[1000, 1025]} tick={tick(3)} hide={state.isHidden("pressure")} />
                  <Tooltip cursor={{ stroke: chartColors.cursor }} content={(props) => <ChartTooltip {...props} formatValue={(v) => String(v)} />} />
                  <Line yAxisId="temp" dataKey="temp" name="Temperature" type="monotone" hide={state.isHidden("temp")} stroke={seriesActiveColor(2)} strokeOpacity={state.opacity("temp")} strokeWidth={2.5} dot={false} isAnimationActive={motion.animate} animationDuration={CHART_ENTER_MS} />
                  <Line yAxisId="pressure" dataKey="pressure" name="Pressure" type="monotone" hide={state.isHidden("pressure")} stroke={seriesActiveColor(3)} strokeOpacity={state.opacity("pressure")} strokeWidth={2} strokeDasharray="5 4" dot={false} isAnimationActive={motion.animate} animationDuration={CHART_ENTER_MS} />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}
      </div>
    </ChartCard>
  );
}
