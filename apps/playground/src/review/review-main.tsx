import "@fontsource-variable/inter";
import "@fontsource-variable/jetbrains-mono";
import "../styles.css";
import { StrictMode } from "react";
import { ThemeProvider } from "@windesign-ds/react";
import { createRoot } from "react-dom/client";
import { ReviewApp } from "./review-app";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ThemeProvider defaultTheme="light" storageKey="ds-review-theme">
      <ReviewApp />
    </ThemeProvider>
  </StrictMode>,
);
