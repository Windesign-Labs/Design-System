import "@fontsource-variable/inter";
import "@fontsource-variable/jetbrains-mono";
import "../styles.css";
import "./chart-pr15.css";
import { StrictMode } from "react";
import { ThemeProvider } from "@windesign-ds/react";
import { createRoot } from "react-dom/client";
import { GoogleAuthProvider } from "../site/google-auth";
import { AuditApp } from "./audit-app";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ThemeProvider defaultTheme="light" storageKey="ds-audit-theme">
      {/* Demos that use the site sign-in (Social Button, Auth Card, gated code) need the same provider as the site. */}
      <GoogleAuthProvider>
        <AuditApp />
      </GoogleAuthProvider>
    </ThemeProvider>
  </StrictMode>,
);
