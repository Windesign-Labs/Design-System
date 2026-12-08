import { useEffect } from "react";
import { useTheme } from "@agenticuix/react";

/**
 * Lets the home page carousel show these pages live, in an iframe (?embed=1).
 * Embedded, the page doesn't scroll (the wheel goes on to the home page) and it
 * follows the site's light or dark theme, sent by postMessage from the same origin.
 */
const params = new URLSearchParams(location.search);
export const EMBEDDED = params.has("embed");

if (EMBEDDED) {
  document.documentElement.dataset.embed = "";
  const style = document.createElement("style");
  style.textContent = "html,body{overflow:hidden;scrollbar-width:none}";
  document.head.append(style);
}

type Mode = "light" | "dark";

export function useEmbedTheme(set: (theme: Mode) => void) {
  useEffect(() => {
    if (!EMBEDDED) return;
    const onMessage = (event: MessageEvent) => {
      if (event.origin !== location.origin) return;
      const data = event.data as { type?: string; theme?: string } | null;
      if (data?.type === "agenticui:theme" && (data.theme === "light" || data.theme === "dark")) set(data.theme);
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [set]);
}

/** For pages whose ThemeProvider owns the theme: render it inside the provider. */
export function EmbedTheme() {
  const { setTheme } = useTheme();
  useEmbedTheme(setTheme);
  return null;
}
