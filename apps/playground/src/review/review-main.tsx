import "@fontsource-variable/inter";
import "@fontsource-variable/jetbrains-mono";
import "../styles.css";
import { StrictMode } from "react";
import { ThemeProvider } from "@windesign-ds/react";
import { createRoot } from "react-dom/client";
import { GoogleAuthProvider } from "../site/google-auth";
import { ReviewApp } from "./review-app";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ThemeProvider defaultTheme="light" storageKey="ds-review-theme">
      {/* Demos that use the site sign-in (Social Button, Auth Card, gated code) need the same provider as the site. */}
      <GoogleAuthProvider>
        <ReviewApp />
      </GoogleAuthProvider>
    </ThemeProvider>
  </StrictMode>,
);
