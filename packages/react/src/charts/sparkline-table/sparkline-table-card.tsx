"use client";

import { Line, LineChart, ResponsiveContainer, YAxis } from "recharts";
import { Chip } from "../../components/badges/chip";
import { Table, TableBody, TableCell, TableColumn, TableHeader, TableRow } from "../../components/table/table";
import { ChartCard, describeChange, format, seriesActiveColor } from "../shared/chart-card";
import { CHART_ENTER_MS, useChartMotion } from "../shared/chart-kit";

/**
 * Sparkline Table: a table where each row carries its own tiny trend line,
 * so many series can be compared in little space. Each sparkline draws in
 * once; the change chip says whether the row is up or down.
 */

export interface SparkRow {
  label: string;
  values: number[];
}

export const SPARKLINE_ROWS: SparkRow[] = [
  { label: "Starter", values: [210, 224, 219, 236, 251, 248, 262, 279, 274, 291, 302, 318] },
  { label: "Team", values: [140, 138, 151, 149, 163, 171, 168, 182, 194, 190, 205, 214] },
  { label: "Business", values: [88, 91, 87, 84, 90, 86, 82, 85, 79, 81, 77, 74] },
  { label: "Enterprise", values: [22, 23, 23, 25, 24, 27, 29, 28, 31, 33, 34, 36] },
  { label: "Education", values: [64, 71, 58, 49, 44, 52, 69, 78, 83, 76, 61, 55] },
];

export interface SparklineTableCardProps {
  rows?: SparkRow[];
  title?: string;
  className?: string;
}

function Sparkline({ values, color, animate }: { values: number[]; color: string; animate: boolean }) {
  return (
    <div aria-hidden className="h-8 w-28">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={values.map((v, i) => ({ i, v }))} margin={{ top: 3, right: 3, bottom: 3, left: 3 }}>
          <YAxis hide domain={["dataMin", "dataMax"]} />
          <Line dataKey="v" type="monotone" stroke={color} strokeWidth={1.75} dot={false} isAnimationActive={animate} animationDuration={CHART_ENTER_MS} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

export function SparklineTableCard({ rows = SPARKLINE_ROWS, title = "Active accounts by plan", className }: SparklineTableCardProps) {
  const motion = useChartMotion();
  const total = rows.reduce((s, r) => s + (r.values[r.values.length - 1] ?? 0), 0);
  return (
    <ChartCard
      title={title}
      value={format.number(total)}
      caption="Last 12 months, one line per plan"
      summary={`${title}: ${rows.map((r) => `${r.label} ${r.values[0]} to ${r.values[r.values.length - 1]}`).join(", ")}.`}
      plotClassName="h-auto"
      className={className}
    >
      <div className="overflow-x-auto rounded-xl bg-surface">
        <Table aria-label={title} size="sm">
          <TableHeader>
            <TableColumn isRowHeader>Plan</TableColumn>
            <TableColumn>Accounts</TableColumn>
            <TableColumn>Trend</TableColumn>
            <TableColumn>Change</TableColumn>
          </TableHeader>
          <TableBody>
            {rows.map((row) => {
              const last = row.values[row.values.length - 1] ?? 0;
              const change = describeChange(last, row.values[0] ?? 0);
              return (
                <TableRow key={row.label}>
                  <TableCell className="whitespace-nowrap">{row.label}</TableCell>
                  <TableCell className="tabular-nums">{format.number(last)}</TableCell>
                  <TableCell>
                    <Sparkline values={row.values} color={change.color === "rose" ? "var(--ds-color-status-danger-solid)" : seriesActiveColor(1)} animate={motion.animate} />
                  </TableCell>
                  <TableCell>
                    <Chip variant="bold" color={change.color}>
                      {change.label}
                    </Chip>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>
    </ChartCard>
  );
}
