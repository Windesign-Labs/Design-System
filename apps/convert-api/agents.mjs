// The agentic reader: four steps instead of one guess.
//
//   1. Planner  looks at the whole screenshot and returns the grid: rows of
//               regions, each with a kind, a title, a box and a width.
//   2. Reader   gets each region cropped out at full resolution (a few per
//               call) and reads it closely: every label, value, axis range.
//   3. Composer is plain code: it puts the regions back into rows.
//   4. Critic   compares the screenshot with the composed layout, fixes
//               what's wrong and names anything that was missed, which the
//               Reader then reads.
//
// Every step's answer still goes through normalizeLayout, so whatever a model
// says can only ever become one of our blocks.

import sharp from "sharp";
import { BLOCK_TYPES, normalizeLayout, parseModelJson } from "./layout-schema.mjs";

const env = process.env;
const MODELS = (env.GEMINI_MODELS || "gemini-3.5-flash,gemini-flash-lite-latest").split(",").map((m) => m.trim()).filter(Boolean);
const STEP_TIMEOUT = Number(env.STEP_TIMEOUT_MS || 40_000);
const READ_BATCH = 4;
const MAX_REGIONS = 16;

const KINDS = [...BLOCK_TYPES, "map"];

// ── Gemini ───────────────────────────────────────────────────────────────────

const image = (mime, base64) => ({ inline_data: { mime_type: mime, data: base64 } });

/** One Gemini call that must return JSON; falls back through MODELS on 429/5xx/timeouts. */
async function ask(parts, { signal } = {}) {
  let lastError;
  for (const model of MODELS) {
    const lite = /lite/.test(model);
    const timeout = AbortSignal.timeout(STEP_TIMEOUT);
    try {
      const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
        method: "POST",
        signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
        headers: { "content-type": "application/json", "x-goog-api-key": env.GEMINI_API_KEY },
        body: JSON.stringify({
          contents: [{ parts }],
          generationConfig: { temperature: 0, responseMimeType: "application/json", ...(lite ? {} : { thinkingConfig: { thinkingLevel: "low" } }) },
        }),
      });
      const text = await res.text();
      if (!res.ok) throw Object.assign(new Error(`${model} HTTP ${res.status}: ${text.slice(0, 160)}`), { status: res.status });
      const json = JSON.parse(text);
      const out = json?.candidates?.[0]?.content?.parts?.map((p) => p.text ?? "").join("") ?? "";
      return { data: parseModelJson(out), model };
    } catch (error) {
      lastError = error;
      if (signal?.aborted) throw error;
      // A bad request won't get better on another model; anything else might.
      if (error.status === 400 || error.status === 403) throw error;
    }
  }
  throw lastError ?? new Error("No Gemini model configured");
}

// ── Prompts ──────────────────────────────────────────────────────────────────

const PRIVACY = `Replace brand, company, product and account names with neutral words (e.g. "Analytics", "Store"). Never output a person's name or email; use roles like "Customer" or "Agent".`;

const PLAN_PROMPT = `You are the planner in a team that rebuilds dashboard screenshots with a design system. Look at the whole screenshot and describe its structure only. Reply with JSON only:
{
  "product": string,                       // neutral product name
  "title": string,                         // the page heading
  "nav": { "items": string[], "active": number } | null,   // sidebar/top nav labels, in order
  "rows": [ { "title": string, "regions": [ { "id": "r1", "kind": Kind, "title": string, "box": [ymin, xmin, ymax, xmax], "cols": number } ] } ]
}
Kind is one of: ${KINDS.join(", ")}.
- kpis: a card with several headline numbers (often with a chart under them: keep the chart in the same region)
- line/bar/donut: a card that is mostly that chart; stat: one big number; table: rows and columns; list: a ranked two-column list (top pages, top cities)
- map: a card with a map and usually a ranked list next to it; progress: labelled progress bars or percentages; funnel: decreasing steps
- feed: activity/notifications/messages; gauge: a dial or ring with one value; empty: a card saying "no data"; text: prose or a notice
Rules:
- A region is one card or one visually separate block. box uses 0-1000 coordinates of the full image.
- rows go top to bottom; regions in a row go left to right; cols is the region's width on a 12-column grid and each row's cols add up to 12.
- A row's title is the section heading above it, or "".
- Leave out the app's global top bar, logos, search box, account menu, help icons, ads, promotions and cookie banners. The sidebar goes in nav, not in rows.
- ${PRIVACY}`;

const BLOCK_SCHEMA = `Block fields by kind (all blocks also take "title", optional "subtitle", optional "filters": string[] for dropdowns/tabs/pills shown on the card, optional "footer": string for a link at the bottom):
  kpis:     "items": [{ "label", "value", "delta", "trend": "up"|"down"|"flat" }], "labels": string[], "series": [{ "name", "points": number[], "dashed": boolean }], "yMax": number
  line:     "value": string, "labels": string[], "series": [...], "yMin": number, "yMax": number, "unit": string
  bar:      "labels": string[], "values": number[], "horizontal": boolean, "yMax": number
  donut:    "slices": [{ "label", "value": number }], "value": string (centre text, if any)
  table:    "columns": string[], "rows": string[][]
  list:     "columns": [string, string], "items": [{ "label", "value", "delta", "trend" }]
  map:      same as list (the places and their values)
  stat:     "value", "caption", optional "series": [{ "name", "points" }] for a sparkline
  progress: "items": [{ "label", "value": string, "percent": number }]
  funnel:   "steps": [{ "label", "value": number }]
  feed:     "items": [{ "title", "meta", "time" }]
  gauge:    "value": number, "max": number, "label": string
  empty:    "text": string
  text:     "text": string`;

const READ_RULES = `Rules:
- Copy every visible label, value, delta and column header exactly as shown (keep units, %, currency, "k").
- Charts: first read the y-axis range (lowest and highest tick) into yMin/yMax. Read the x-axis labels in order. Then, for each series, give one point per x position (use 12 to 30 points for dense lines), reading its height against the axis ticks. Use legend names as series names; dashed lines get "dashed": true. Never invent a series that isn't drawn.
- delta trend comes from its arrow or colour (red/down arrow = "down").
- Tables: every visible row (up to 12), every column, cells as text.
- A card that only says "No data available" or similar is kind "empty" with that text, even if it was planned as something else.
- If the region turns out to be a different kind than planned, use the right kind.
- ${PRIVACY}`;

const readPrompt = (regions) => `You are the reader in a team that rebuilds dashboard screenshots with a design system. Each image below is one region cropped from a dashboard, introduced by its id, the planner's guess at its kind and its title. Read each one closely. Reply with JSON only: { "blocks": [ { "id": string, "type": Kind, ...fields } ] }, one block per region, same ids.
${BLOCK_SCHEMA}
${READ_RULES}
Regions: ${regions.map((r) => `${r.id} (${r.kind}, "${r.title}")`).join("; ")}`;

const criticPrompt = (layout) => `You are the critic in a team that rebuilds dashboard screenshots with a design system. The screenshot is attached; the team's layout for it is below. Compare them region by region, top to bottom.
Look for: a card that is missing; a wrong number, label or delta; a chart whose axis range or shape doesn't match; a wrong kind (e.g. a table read as a list); wrong widths or order in a row.
Reply with JSON only:
{
  "score": number,                     // 1-10, how faithful the layout is
  "fixes": [ { "id": string, "block": Block } ],          // full replacement blocks for regions that are wrong
  "missing": [ { "row": number, "after": string | null, "kind": Kind, "title": string, "box": [ymin, xmin, ymax, xmax], "cols": number } ]   // cards that were missed: row index, and the id they come after (null = first)
}
Keep fixes to real problems; an empty list is fine. Kind is one of: ${KINDS.join(", ")}.
${BLOCK_SCHEMA}
${PRIVACY}
Layout:
${JSON.stringify(layout)}`;

// ── Image crops ──────────────────────────────────────────────────────────────

async function cropper(base64) {
  const source = sharp(Buffer.from(base64, "base64"), { limitInputPixels: 60_000_000 });
  const { width = 0, height = 0 } = await source.metadata();
  return async (box) => {
    const [y0, x0, y1, x1] = box.map((n) => Math.min(1000, Math.max(0, Number(n) || 0)));
    const pad = 12; // in 0-1000 units, so a card's edge isn't cut off
    const left = Math.floor((Math.max(0, x0 - pad) / 1000) * width);
    const top = Math.floor((Math.max(0, y0 - pad) / 1000) * height);
    const w = Math.max(32, Math.min(width - left, Math.ceil(((Math.min(1000, x1 + pad) - Math.max(0, x0 - pad)) / 1000) * width)));
    const h = Math.max(32, Math.min(height - top, Math.ceil(((Math.min(1000, y1 + pad) - Math.max(0, y0 - pad)) / 1000) * height)));
    let img = sharp(Buffer.from(base64, "base64")).extract({ left, top, width: w, height: h });
    // Small crops are upscaled so small text reads; big ones capped.
    const longest = Math.max(w, h);
    if (longest < 900) img = img.resize({ width: Math.round((w * 900) / longest), kernel: "lanczos3" });
    else if (longest > 1800) img = img.resize({ width: Math.round((w * 1800) / longest) });
    const buf = await img.png().toBuffer();
    return image("image/png", buf.toString("base64"));
  };
}

// ── Steps ────────────────────────────────────────────────────────────────────

const validBox = (b) => Array.isArray(b) && b.length === 4 && b.every((n) => Number.isFinite(Number(n))) && Number(b[2]) > Number(b[0]) && Number(b[3]) > Number(b[1]);

function cleanPlan(raw) {
  let n = 0;
  const rows = (Array.isArray(raw?.rows) ? raw.rows : [])
    .map((row) => ({
      title: String(row?.title ?? "").slice(0, 60),
      regions: (Array.isArray(row?.regions) ? row.regions : [])
        .filter((r) => validBox(r?.box))
        .map((r) => ({ id: `r${++n}`, kind: KINDS.includes(r.kind) ? r.kind : "text", title: String(r.title ?? "").slice(0, 60), box: r.box.map(Number), cols: Number(r.cols) || 0 })),
    }))
    .filter((row) => row.regions.length);
  // Keep the first MAX_REGIONS regions; fix each row's widths to add up to 12.
  let budget = MAX_REGIONS;
  for (const row of rows) {
    row.regions = row.regions.slice(0, Math.max(0, budget));
    budget -= row.regions.length;
    fitCols(row.regions);
  }
  return { product: raw?.product, title: raw?.title, nav: raw?.nav ?? null, rows: rows.filter((r) => r.regions.length) };
}

function fitCols(regions) {
  if (!regions.length) return;
  const widths = regions.map((r) => (r.box[3] - r.box[1]) || 1);
  const sum = regions.reduce((s, r) => s + (r.cols > 0 ? r.cols : 0), 0);
  if (sum !== 12 || regions.some((r) => r.cols < 1)) {
    // Fall back to the boxes' real widths.
    const total = widths.reduce((a, b) => a + b, 0);
    let left = 12;
    regions.forEach((r, i) => {
      const remaining = regions.length - i - 1;
      r.cols = i === regions.length - 1 ? left : Math.max(1, Math.min(left - remaining, Math.round((widths[i] / total) * 12)));
      left -= r.cols;
    });
  }
}

async function readRegions(regions, crop, signal) {
  const batches = [];
  for (let i = 0; i < regions.length; i += READ_BATCH) batches.push(regions.slice(i, i + READ_BATCH));
  const results = await Promise.all(
    batches.map(async (batch) => {
      const parts = [{ text: readPrompt(batch) }];
      for (const r of batch) {
        parts.push({ text: `Region ${r.id} (${r.kind}, "${r.title}"):` });
        parts.push(await crop(r.box));
      }
      try {
        const { data } = await ask(parts, { signal });
        return Array.isArray(data?.blocks) ? data.blocks : [];
      } catch {
        return []; // a failed batch leaves its regions to the fallback below
      }
    }),
  );
  const byId = new Map(results.flat().filter((b) => b && typeof b === "object").map((b) => [String(b.id), b]));
  return regions.map((r) => {
    const block = byId.get(r.id) ?? { type: "empty", text: "Couldn't read this card" };
    return { ...block, id: r.id, type: block.type === "map" ? "list" : block.type, title: block.title || r.title, cols: r.cols };
  });
}

function compose(plan, blocksById) {
  return {
    product: plan.product,
    title: plan.title,
    nav: plan.nav,
    sections: plan.rows.map((row) => ({ title: row.title, blocks: row.regions.map((r) => blocksById.get(r.id)).filter(Boolean) })),
  };
}

/** Drops ids and anything normalizeLayout can't use, for the critic to read. */
const forCritic = (layout) => ({
  title: layout.title,
  rows: layout.sections.map((s, i) => ({ row: i, title: s.title, blocks: s.blocks })),
});

/**
 * Runs the four steps. `onStep({ step, status, detail })` reports progress so
 * the page can show it as it happens.
 */
export async function agenticConvert({ mime, base64 }, { onStep = () => {}, signal } = {}) {
  const started = Date.now();
  const whole = image(mime, base64);
  const crop = await cropper(base64);
  const models = new Set();

  // 1. Plan
  onStep({ step: "plan", status: "running" });
  const planned = await ask([{ text: PLAN_PROMPT }, whole], { signal });
  models.add(planned.model);
  const plan = cleanPlan(planned.data);
  const regions = plan.rows.flatMap((r) => r.regions);
  if (!regions.length) throw new Error("Planner found no regions");
  onStep({ step: "plan", status: "done", detail: `${plan.rows.length} rows, ${regions.length} cards` });

  // 2. Read
  onStep({ step: "read", status: "running", detail: `${regions.length} cards` });
  const blocks = await readRegions(regions, crop, signal);
  const byId = new Map(blocks.map((b) => [b.id, b]));
  onStep({ step: "read", status: "done", detail: `${blocks.filter((b) => b.text !== "Couldn't read this card").length} of ${regions.length} cards read` });

  // 3. Compose
  onStep({ step: "compose", status: "running" });
  let layout = compose(plan, byId);
  normalizeLayout(layout); // throws early if nothing usable came back
  onStep({ step: "compose", status: "done", detail: `${layout.sections.length} sections` });

  // 4. Critic, one round
  onStep({ step: "critic", status: "running" });
  let score = null;
  let fixed = 0;
  let added = 0;
  try {
    const review = await ask([{ text: criticPrompt(forCritic(layout)) }, whole], { signal });
    models.add(review.model);
    score = Number(review.data?.score) || null;
    for (const fix of Array.isArray(review.data?.fixes) ? review.data.fixes.slice(0, 8) : []) {
      const old = byId.get(String(fix?.id));
      if (!old || !fix.block || typeof fix.block !== "object") continue;
      const type = fix.block.type === "map" ? "list" : fix.block.type;
      byId.set(old.id, { ...fix.block, type, id: old.id, title: fix.block.title || old.title, cols: old.cols });
      fixed += 1;
    }
    const missing = (Array.isArray(review.data?.missing) ? review.data.missing : []).filter((m) => validBox(m?.box)).slice(0, 4);
    if (missing.length && regions.length < MAX_REGIONS) {
      let n = regions.length;
      const extra = missing.map((m) => ({ ...m, id: `r${++n}`, kind: KINDS.includes(m.kind) ? m.kind : "text", title: String(m.title ?? ""), box: m.box.map(Number), cols: Math.min(12, Math.max(1, Number(m.cols) || 4)) }));
      const read = await readRegions(extra, crop, signal);
      read.forEach((block, i) => {
        const m = extra[i];
        const row = plan.rows[Math.min(plan.rows.length - 1, Math.max(0, Number(m.row) || 0))];
        const at = m.after ? row.regions.findIndex((r) => r.id === m.after) + 1 : 0;
        row.regions.splice(at < 0 ? row.regions.length : at, 0, m);
        fitCols(row.regions);
        for (const r of row.regions) {
          const b = byId.get(r.id);
          if (b) b.cols = r.cols;
        }
        byId.set(m.id, { ...block, cols: m.cols });
        added += 1;
      });
    }
    layout = compose(plan, byId);
  } catch {
    // The critic is a bonus: without it we still have the read layout.
  }
  onStep({ step: "critic", status: "done", detail: [score ? `score ${score}/10` : null, `${fixed} fixed`, `${added} added`].filter(Boolean).join(", ") });

  return { layout: normalizeLayout(layout), models: [...models], ms: Date.now() - started, score, fixed, added };
}
