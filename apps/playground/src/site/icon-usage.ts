import { useSyncExternalStore } from "react";

/**
 * What a visitor has taken from the icon library, kept in this browser only.
 *
 * Without signing in, a visitor can download or copy FREE_ICONS icons; after
 * that the library asks them to sign in. Signed in, there is no cap. The site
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
  /** ms since epoch. */
  at: number;
  /** Who was signed in, if anyone. */
  email?: string;
}

interface UsageState {
  /** Icons taken while signed out; counts against FREE_ICONS. */
  anonymous: number;
  history: IconTake[];
  defaultTone: IconTone;
}

const KEY = "ds-icon-usage";
const EMPTY: UsageState = { anonymous: 0, history: [], defaultTone: "stroke" };

function read(): UsageState {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return EMPTY;
    const parsed = JSON.parse(raw) as Partial<UsageState>;
    return {
      anonymous: Number(parsed.anonymous) || 0,
      history: Array.isArray(parsed.history) ? parsed.history.slice(0, 200) : [],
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
export const remaining = (signedIn: boolean, s: UsageState = state) => (signedIn ? Infinity : Math.max(0, FREE_ICONS - s.anonymous));

/** Records icons taken. Returns false, recording nothing, if they would pass the free limit. */
export function takeIcons(items: Omit<IconTake, "at" | "email">[], email?: string): boolean {
  if (!email && items.length > remaining(false)) return false;
  const at = Date.now();
  write({
    ...state,
    anonymous: email ? state.anonymous : state.anonymous + items.length,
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
