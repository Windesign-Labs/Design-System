import "@fontsource-variable/inter";
import "@fontsource-variable/jetbrains-mono";
import "./styles.css";
import { StrictMode } from "react";
import { ThemeProvider } from "@windesign-ds/react";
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
    {/* One theme choice for the whole site, light until someone picks dark; index.html applies it before first paint. */}
    <ThemeProvider defaultTheme="light">
      <GoogleAuthProvider>
        <App />
      </GoogleAuthProvider>
    </ThemeProvider>
  </StrictMode>,
);
