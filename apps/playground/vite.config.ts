import { fileURLToPath } from "node:url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig, defaultClientConditions } from "vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  // The workspace packages export their TypeScript source under "windesign-source", so the
  // playground runs on live source instead of a published build.
  resolve: { conditions: ["windesign-source", ...defaultClientConditions] },
  server: { port: 5180, strictPort: true },
  // The docs site, /demo (a small app built the way a package user would build one), and
  // /dashboards/*, the sample dashboards the home page carousel shows live.
  build: {
    rollupOptions: {
      input: {
        main: fileURLToPath(new URL("./index.html", import.meta.url)),
        demo: fileURLToPath(new URL("./demo/index.html", import.meta.url)),
        ...Object.fromEntries(
          ["analytics-home", "finance", "dental", "users", "assistant", "wallet", "admin", "workspace", "console"].map((slug) => [
            `dashboard-${slug}`,
            fileURLToPath(new URL(`./dashboards/${slug}.html`, import.meta.url)),
          ]),
        ),
      },
    },
  },
});
