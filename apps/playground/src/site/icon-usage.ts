import { useSyncExternalStore } from "react";

/**
 * What a visitor has taken from the icon library, kept in this browser only.
 *
 * Without signing in, a visitor can download or copy FREE_ICONS different
 * icons (taking the same icon again, in another style or format, is free);
 * after that the library asks them to sign in. Signed in, there is no cap. The site
 * is static, so this is a gentle limit kept in localStorage, not a lock: a
 * real product would count on its own server.
 */

export const FREE_ICONS = 10;
export type IconTone = "stroke" | "duotone" | "twotone" | "solid";
export const TONES: { id: IconTone; label: string }[] = [
  { id: "stroke", label: "Stroke" },
  { id: "duotone", label: "Duotone" },
  { id: "twotone", label: "Twotone" },
  { id: "solid", label: "Solid" },
];

export interface IconTake {
  name: string;
  tone: IconTone;
  kind: "svg" | "png" | "copy";
  /** The format and corner style it was taken in, e.g. "React" and "rounded". */
  format?: string;
  corner?: string;
  /** ms since epoch. */
  at: number;
  /** Who was signed in, if anyone. */
  email?: string;
}

interface UsageState {
  /** The different icons taken while signed out; they count against FREE_ICONS. */
  free: string[];
  history: IconTake[];
  defaultTone: IconTone;
}

const KEY = "ds-icon-usage";
const EMPTY: UsageState = { free: [], history: [], defaultTone: "stroke" };

function read(): UsageState {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return EMPTY;
    const parsed = JSON.parse(raw) as Partial<UsageState> & { anonymous?: number };
    const history = Array.isArray(parsed.history) ? parsed.history.slice(0, 200) : [];
    // Older copies kept only a count: rebuild the names from the signed-out history.
    const free = Array.isArray(parsed.free)
      ? parsed.free.slice(0, FREE_ICONS)
      : [...new Set(history.filter((h) => !h.email).map((h) => h.name))].slice(0, Math.min(FREE_ICONS, Number(parsed.anonymous) || 0));
    return {
      free,
      history,
      defaultTone: TONES.some((t) => t.id === parsed.defaultTone) ? (parsed.defaultTone as IconTone) : "stroke",
    };
  } catch {
    return EMPTY;
  }
}

let state: UsageState = typeof window === "undefined" ? EMPTY : read();
const listeners = new Set<() => void>();

function write(next: UsageState) {
  state = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // Private windows can refuse storage; the count then lasts until reload.
  }
  listeners.forEach((l) => l());
}

if (typeof window !== "undefined") {
  // Another tab took icons: follow its count.
  window.addEventListener("storage", (e) => {
    if (e.key !== KEY) return;
    state = read();
    listeners.forEach((l) => l());
  });
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

export function useIconUsage() {
  return useSyncExternalStore(
    subscribe,
    () => state,
    () => EMPTY,
  );
}

/** How many more icons a visitor may take now. Infinity when signed in. */
export const remaining = (signedIn: boolean, s: UsageState = state) => (signedIn ? Infinity : Math.max(0, FREE_ICONS - s.free.length));

/** The icons in `names` that would count against the free allowance: the ones not taken yet. */
export const newIcons = (names: string[], s: UsageState = state) => [...new Set(names)].filter((n) => !s.free.includes(n));

/** Records icons taken. Returns false, recording nothing, if they would pass the free limit. */
export function takeIcons(items: Omit<IconTake, "at" | "email">[], email?: string): boolean {
  const fresh = email ? [] : newIcons(items.map((i) => i.name));
  if (fresh.length > remaining(false)) return false;
  const at = Date.now();
  write({
    ...state,
    free: [...state.free, ...fresh],
    history: [...items.map((i) => ({ ...i, at, email })), ...state.history].slice(0, 200),
  });
  return true;
}

export function setDefaultTone(tone: IconTone) {
  write({ ...state, defaultTone: tone });
}

export function clearIconHistory() {
  write({ ...state, history: [] });
}
