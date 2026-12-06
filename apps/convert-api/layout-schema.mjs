// The layout a vision model returns for a dashboard screenshot, and the one
// place that cleans it. The backend runs `normalizeLayout` before answering,
// and the demo page runs it again on whatever it renders, so a sloppy or
// hostile answer can only ever become one of our own blocks.
//
// Plain JavaScript on purpose: the API runs it under Node with no build step,
// and the playground imports the same file (types in layout-schema.d.mts).

export const BLOCK_TYPES = ["kpis", "line", "bar", "donut", "table", "list", "stat", "empty", "text"];

const LIMITS = { sections: 8, blocks: 6, kpis: 6, series: 4, points: 40, slices: 8, columns: 6, rows: 12, items: 10, nav: 12 };

const str = (value, max = 80) => {
  if (value === null || value === undefined) return "";
  return String(value).replace(/\s+/g, " ").trim().slice(0, max);
};

/** "1.6k", "₹4,210", "-0.4%" and plain numbers all become a number, or null. */
export function toNumber(value) {
  if (typeof value === "number") return Number.isFinite(value) ? value : null;
  const text = str(value, 40).replace(/[, ]/g, "");
  const match = text.match(/-?\d+(\.\d+)?/);
  if (!match) return null;
  let n = Number(match[0]);
  if (/k\b|k$/i.test(text)) n *= 1e3;
  else if (/m\b|m$/i.test(text)) n *= 1e6;
  else if (/b\b|b$/i.test(text)) n *= 1e9;
  return Number.isFinite(n) ? n : null;
}

const trendOf = (raw, delta) => {
  if (raw === "up" || raw === "down" || raw === "flat") return raw;
  const text = str(delta, 20);
  if (/^[-−↓]/.test(text) || /↓/.test(text)) return "down";
  if (/^[+↑]/.test(text) || /↑/.test(text)) return "up";
  return toNumber(text) ? (toNumber(text) < 0 ? "down" : "up") : "flat";
};

const span = (value, fallback) => (value === 1 || value === 2 || value === 3 ? value : fallback);

const numbers = (list, max) =>
  (Array.isArray(list) ? list : [])
    .slice(0, max)
    .map(toNumber)
    .map((n) => n ?? 0);

function block(raw) {
  if (!raw || typeof raw !== "object") return null;
  const type = BLOCK_TYPES.includes(raw.type) ? raw.type : null;
  if (!type) return null;
  const title = str(raw.title, 60);

  switch (type) {
    case "kpis": {
      const items = (Array.isArray(raw.items) ? raw.items : []).slice(0, LIMITS.kpis).map((item) => ({
        label: str(item?.label, 32),
        value: str(item?.value, 16),
        delta: str(item?.delta, 12),
        trend: trendOf(item?.trend, item?.delta),
      })).filter((item) => item.label && item.value);
      if (!items.length) return null;
      const labels = (Array.isArray(raw.labels) ? raw.labels : []).slice(0, LIMITS.points).map((l) => str(l, 12));
      const series = seriesOf(raw.series, labels.length);
      return { type, title, span: span(raw.span, 3), items, labels, series };
    }
    case "line": {
      const labels = (Array.isArray(raw.labels) ? raw.labels : []).slice(0, LIMITS.points).map((l) => str(l, 12));
      const series = seriesOf(raw.series, labels.length);
      if (!series.length) return null;
      return { type, title, span: span(raw.span, 2), value: str(raw.value, 16), labels, series };
    }
    case "bar": {
      const labels = (Array.isArray(raw.labels) ? raw.labels : []).slice(0, LIMITS.points).map((l) => str(l, 20));
      const values = numbers(raw.values, labels.length);
      if (!labels.length) return null;
      return { type, title, span: span(raw.span, 1), labels, values };
    }
    case "donut": {
      const slices = (Array.isArray(raw.slices) ? raw.slices : []).slice(0, LIMITS.slices).map((s) => ({
        label: str(s?.label, 24),
        value: toNumber(s?.value) ?? 0,
      })).filter((s) => s.label && s.value > 0);
      if (!slices.length) return null;
      return { type, title, span: span(raw.span, 1), slices };
    }
    case "table": {
      const columns = (Array.isArray(raw.columns) ? raw.columns : []).slice(0, LIMITS.columns).map((c) => str(c, 24)).filter(Boolean);
      if (!columns.length) return null;
      const rows = (Array.isArray(raw.rows) ? raw.rows : [])
        .slice(0, LIMITS.rows)
        .map((row) => columns.map((_, i) => str(Array.isArray(row) ? row[i] : "", 40)));
      return { type, title, span: span(raw.span, 3), columns, rows };
    }
    case "list": {
      const items = (Array.isArray(raw.items) ? raw.items : []).slice(0, LIMITS.items).map((item) => ({
        label: str(item?.label, 40),
        value: str(item?.value, 16),
        delta: str(item?.delta, 12),
        trend: trendOf(item?.trend, item?.delta),
      })).filter((item) => item.label);
      if (!items.length) return null;
      return { type, title, span: span(raw.span, 1), columns: [str(raw.columns?.[0], 20), str(raw.columns?.[1], 20)], items };
    }
    case "stat":
      if (!str(raw.value)) return null;
      return { type, title, span: span(raw.span, 1), value: str(raw.value, 16), caption: str(raw.caption, 80) };
    case "empty":
      return { type, title, span: span(raw.span, 1), text: str(raw.text, 120) || "No data available" };
    case "text":
      if (!str(raw.text)) return null;
      return { type, title, span: span(raw.span, 3), text: str(raw.text, 280) };
  }
  return null;
}

function seriesOf(list, length) {
  return (Array.isArray(list) ? list : [])
    .slice(0, LIMITS.series)
    .map((s, i) => ({
      name: str(s?.name, 24) || `Series ${i + 1}`,
      dashed: Boolean(s?.dashed),
      points: numbers(s?.points, length || LIMITS.points),
    }))
    .filter((s) => s.points.length > 1);
}

/** Cleans any parsed JSON into a Layout, or throws if nothing usable is left. */
export function normalizeLayout(raw) {
  if (!raw || typeof raw !== "object") throw new Error("Layout is not an object");
  const sections = (Array.isArray(raw.sections) ? raw.sections : [])
    .slice(0, LIMITS.sections)
    .map((section) => ({
      title: str(section?.title, 60),
      blocks: (Array.isArray(section?.blocks) ? section.blocks : []).slice(0, LIMITS.blocks).map(block).filter(Boolean),
    }))
    .filter((section) => section.blocks.length);
  if (!sections.length) throw new Error("Layout has no usable blocks");
  const navItems = (Array.isArray(raw.nav?.items) ? raw.nav.items : []).slice(0, LIMITS.nav).map((n) => str(n, 24)).filter(Boolean);
  const active = Number.isInteger(raw.nav?.active) && raw.nav.active >= 0 && raw.nav.active < navItems.length ? raw.nav.active : 0;
  return {
    product: str(raw.product, 32) || "Analytics",
    title: str(raw.title, 60) || "Overview",
    nav: navItems.length ? { items: navItems, active } : null,
    sections,
  };
}

/** Pulls the first JSON object out of a model's reply (code fences, prose around it). */
export function parseModelJson(text) {
  const cleaned = String(text ?? "").replace(/```(?:json)?/gi, "");
  const start = cleaned.indexOf("{");
  const end = cleaned.lastIndexOf("}");
  if (start < 0 || end <= start) throw new Error("No JSON object in reply");
  return JSON.parse(cleaned.slice(start, end + 1));
}

/** The one prompt every provider gets. */
export const LAYOUT_PROMPT = `You convert a screenshot of a software dashboard into a JSON layout. Reply with JSON only, no prose.

Schema:
{
  "product": string,            // a neutral product name such as "Analytics" or "Sales"; never a real brand
  "title": string,              // the page title, e.g. "Home"
  "nav": { "items": string[], "active": number } | null,   // sidebar or top navigation labels, if any
  "sections": [ { "title": string, "blocks": Block[] } ]   // top to bottom, as on the screen
}
Block is one of:
  { "type": "kpis", "title": string, "span": 1|2|3, "items": [{ "label", "value", "delta", "trend": "up"|"down"|"flat" }], "labels": string[], "series": [{ "name", "points": number[], "dashed": boolean }] }   // a row of headline metrics, optionally with the chart under them
  { "type": "line", "title", "span", "value": string, "labels": string[], "series": [{ "name", "points": number[], "dashed": boolean }] }
  { "type": "bar", "title", "span", "labels": string[], "values": number[] }
  { "type": "donut", "title", "span", "slices": [{ "label", "value": number }] }
  { "type": "table", "title", "span", "columns": string[], "rows": string[][] }
  { "type": "list", "title", "span", "columns": [string, string], "items": [{ "label", "value", "delta", "trend" }] }   // ranked lists, top countries, top pages; also use it for maps
  { "type": "stat", "title", "span", "value": string, "caption": string }
  { "type": "empty", "title", "span", "text": string }   // a card that shows "No data" or similar
  { "type": "text", "title", "span", "text": string }

Rules:
- span is the block's width in thirds of the page row: 1 = a third, 2 = two thirds, 3 = full width.
- Copy labels, values and deltas exactly as shown. Read chart points from the axis as well as you can (8 to 30 points).
- Leave out ads, promotions, cookie banners, account menus and logos.
- Replace brand, company, product and account names with neutral words. Never output a person's name or email.
- At most 8 sections and 6 blocks per section.`;
