import { useEffect, useState, useSyncExternalStore } from "react";
import type { IconTone } from "./icon-usage";

/* The icon set as the icon forge draws it: every icon in four corner styles and
   four tones. The data is made at build time (tools/icon-forge/site-data.mjs ->
   public/icon-data) and loaded here one corner style at a time, so the library
   fetches only what it shows. */

export type Corner = "rounded" | "pillow" | "standard" | "sharp";
export const CORNERS: { id: Corner; label: string }[] = [
  { id: "rounded", label: "Rounded" },
  { id: "pillow", label: "Pillow" },
  { id: "standard", label: "Standard" },
  { id: "sharp", label: "Sharp" },
];
const TONE_ORDER: IconTone[] = ["stroke", "duotone", "twotone", "solid"];

export interface Variant {
  attrs: Record<string, string>;
  body: string;
}
/** One icon, in the forge's own shape, so the motion code reads it as it is. */
export type IconRecord = { name: string; category: string; tags: string[] } & Partial<Record<Corner, Record<IconTone, Variant>>>;

const base = `${import.meta.env.BASE_URL}icon-data/`;

function attrsFor(corner: Corner, tone: IconTone): Record<string, string> {
  if (tone === "solid") return { fill: "currentColor" };
  const sharp = corner === "sharp";
  return { fill: "none", stroke: "currentColor", "stroke-width": "1.5", "stroke-linecap": sharp ? "square" : "round", "stroke-linejoin": sharp ? "miter" : "round" };
}

/* One store for the whole site: the meta first, then each corner as it's asked for. */
const ICONS: Record<string, IconRecord> = {};
/** The live store, filled as each file arrives. */
export const iconStore = ICONS;
let NAMES: string[] = [];
let version = 0;
let failed = false;
const listeners = new Set<() => void>();
const bump = () => {
  version++;
  listeners.forEach((l) => l());
};
const pending = new Map<string, Promise<void>>();

/* The files are packed (deflated, then scrambled with a key made per build) so the
   set isn't served as open JSON; see scripts/icon-data.mjs. The key file is
   generated, so it's read through a glob, which is empty instead of an error
   when it hasn't been made yet. */
const keyModule = Object.values(import.meta.glob<{ ICON_KEY: string }>("./icon-key.gen.ts", { eager: true }))[0];
const KEY = Uint8Array.from(atob(keyModule?.ICON_KEY ?? ""), (c) => c.charCodeAt(0));

/** Mirrors scripts/icon-pack.mjs (scramble), which is its own inverse. */
function unscramble(bytes: Uint8Array<ArrayBuffer>) {
  for (let i = 0; i < bytes.length; i++) bytes[i] = bytes[i]! ^ KEY[i & 31]! ^ ((Math.imul(i, 2654435761) >>> 24) & 0xff);
  return bytes;
}

async function getJson<T>(file: string): Promise<T> {
  const res = await fetch(base + file.replace(/\.json$/, ".bin"), { credentials: "same-origin" });
  if (!res.ok) throw new Error(`${file}: ${res.status}`);
  const packed = unscramble(new Uint8Array(await res.arrayBuffer()));
  const text = await new Response(new Blob([packed]).stream().pipeThrough(new DecompressionStream("deflate-raw"))).text();
  return JSON.parse(text) as T;
}

function once(key: string, run: () => Promise<void>) {
  let p = pending.get(key);
  if (!p) {
    p = run().catch((err) => {
      pending.delete(key);
      failed = true;
      bump();
      throw err;
    });
    pending.set(key, p);
  }
  return p;
}

const loadMeta = () =>
  once("meta", async () => {
    const rows = await getJson<[string, string, string[]][]>("meta.json");
    NAMES = rows.map(([name]) => name);
    for (const [name, category, tags] of rows) ICONS[name] = { ...ICONS[name], name, category, tags };
    bump();
  });

export const loadCorner = (corner: Corner) =>
  once(corner, async () => {
    const [rows] = await Promise.all([getJson<(string | 0)[][]>(`${corner}.json`), loadMeta()]);
    rows.forEach((bodies, i) => {
      const name = NAMES[i]!;
      const variants = {} as Record<IconTone, Variant>;
      TONE_ORDER.forEach((tone, t) => {
        const body = bodies[t] === 0 ? (bodies[0] as string) : (bodies[t] as string);
        variants[tone] = { attrs: attrsFor(corner, tone), body };
      });
      ICONS[name]![corner] = variants;
    });
    failed = false;
    bump();
  });

let SOURCES: Record<string, string> = {};
export const loadSources = () =>
  once("sources", async () => {
    SOURCES = Object.fromEntries(await getJson<[string, string][]>("sources.json"));
    bump();
  });
export const sourceOf = (name: string) => SOURCES[name];

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

/** The icon data, loading `corner` (and always rounded, which the page chrome and motion use). */
export function useIconData(corner: Corner) {
  const v = useSyncExternalStore(subscribe, () => version, () => 0);
  const [, setTried] = useState(0);
  useEffect(() => {
    loadCorner("rounded").catch(() => setTried((n) => n + 1));
    if (corner !== "rounded") loadCorner(corner).catch(() => setTried((n) => n + 1));
  }, [corner]);
  return {
    version: v,
    icons: ICONS,
    names: NAMES,
    ready: NAMES.length > 0 && Boolean(ICONS[NAMES[0]!]?.[corner]) && Boolean(ICONS[NAMES[0]!]?.rounded),
    failed,
    retry: () => {
      failed = false;
      loadCorner("rounded").catch(() => undefined);
      if (corner !== "rounded") loadCorner(corner).catch(() => undefined);
      bump();
    },
  };
}

export function svgString(v: Variant, size: number, stroke = 1.5) {
  const a = Object.entries(v.attrs)
    .map(([k, x]) => ` ${k}="${k === "stroke-width" ? stroke : x}"`)
    .join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24"${a}>${v.body}</svg>`;
}
