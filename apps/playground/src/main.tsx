// Inter with its optical-size axis: the same family as everywhere else, plus the display cut that the
// site's headings use (see site/display-font.css).
import "@fontsource-variable/inter/opsz.css";
import "@fontsource-variable/jetbrains-mono";
import "./styles.css";
import "./site/display-font.css";
import { StrictMode } from "react";
import { ThemeProvider } from "@agenticuix/react";
import { createRoot } from "react-dom/client";
import { App } from "./app";
import { GoogleAuthProvider } from "./site/google-auth";

// There is one theme now: forget a brand picked before.
try {
  localStorage.removeItem("ds-brand");
  // The accent went from teal to blue: a stored teal was the old default, so it follows.
  if (localStorage.getItem("ds-accent") === "lagoon") localStorage.removeItem("ds-accent");
} catch {
  // Storage can be unavailable (private mode); nothing was stored then.
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    {/* The site follows the system's light or dark; a choice lasts for the visit (index.html clears it for a new session and applies the theme before first paint). */}
    <ThemeProvider defaultTheme="system">
      <GoogleAuthProvider>
        <App />
      </GoogleAuthProvider>
    </ThemeProvider>
  </StrictMode>,
);
