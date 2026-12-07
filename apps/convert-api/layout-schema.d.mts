export type Trend = "up" | "down" | "flat";
export type Span = 1 | 2 | 3;

export interface Metric {
  label: string;
  value: string;
  delta: string;
  trend: Trend;
}

export interface Series {
  name: string;
  dashed: boolean;
  points: number[];
}

export type Block =
  | { type: "kpis"; title: string; span: Span; items: Metric[]; labels: string[]; series: Series[] }
  | { type: "line"; title: string; span: Span; value: string; labels: string[]; series: Series[] }
  | { type: "bar"; title: string; span: Span; labels: string[]; values: number[] }
  | { type: "donut"; title: string; span: Span; slices: { label: string; value: number }[] }
  | { type: "table"; title: string; span: Span; columns: string[]; rows: string[][] }
  | { type: "list"; title: string; span: Span; columns: [string, string]; items: Metric[] }
  | { type: "stat"; title: string; span: Span; value: string; caption: string }
  | { type: "empty"; title: string; span: Span; text: string }
  | { type: "text"; title: string; span: Span; text: string };

export interface Section {
  title: string;
  blocks: Block[];
}

export interface Layout {
  product: string;
  title: string;
  nav: { items: string[]; active: number } | null;
  sections: Section[];
}

export const BLOCK_TYPES: Block["type"][];
export function toNumber(value: unknown): number | null;
export function normalizeLayout(raw: unknown): Layout;
export function parseModelJson(text: string): unknown;
export const LAYOUT_PROMPT: string;
