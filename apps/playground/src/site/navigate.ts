/**
 * Moving between pages without a reload. Kept apart from routes.ts (which
 * reads the catalog) so any component can navigate without importing it.
 */

export const NAVIGATE = "agenticds:navigate";

/** Moves an old hash link (#/pricing) to its path (/pricing), keeping the history clean. */
export function moveHashToPath() {
  const { hash } = window.location;
  if (!hash.startsWith("#/")) return false;
  window.history.replaceState(null, "", hash.slice(1));
  return true;
}

/**
 * Goes to a page of the site without reloading it. A link to a section on the
 * same page (/docs/theming#tokens) scrolls to it; everything else starts at the top.
 */
export function navigate(to: string, options: { replace?: boolean } = {}) {
  const url = new URL(to, window.location.href);
  if (url.origin !== window.location.origin) {
    window.location.assign(url.href);
    return;
  }
  const next = url.pathname + url.search + url.hash;
  if (next !== window.location.pathname + window.location.search + window.location.hash) {
    window.history[options.replace ? "replaceState" : "pushState"](null, "", next);
  }
  window.dispatchEvent(new Event(NAVIGATE));
  if (url.hash.length > 1) {
    requestAnimationFrame(() => document.getElementById(decodeURIComponent(url.hash.slice(1)))?.scrollIntoView({ block: "start" }));
  } else {
    window.scrollTo({ top: 0 });
  }
}

/** An onPress handler that goes to a page: `onPress={go("/pricing")}`. */
export const go = (to: string) => () => navigate(to);
