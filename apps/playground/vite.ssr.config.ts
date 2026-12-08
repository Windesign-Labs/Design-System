import { defineConfig, defaultServerConditions } from "vite";
import react from "@vitejs/plugin-react";

/**
 * Builds src/seo/prerender-entry.ts for Node, so scripts/prerender.mjs can
 * write each page's own HTML (title, description, canonical, structured data
 * and a plain copy of the content) after the site build. The workspace
 * packages are bundled from source, like the site; everything else stays
 * an ordinary Node import.
 */
export default defineConfig({
  plugins: [react()],
  ssr: {
    resolve: { conditions: ["windesign-source", ...defaultServerConditions], externalConditions: ["windesign-source"] },
    noExternal: [/^@agenticuix\//],
  },
  build: {
    ssr: "src/seo/prerender-entry.ts",
    outDir: "dist-ssr",
    emptyOutDir: true,
    rollupOptions: { output: { entryFileNames: "prerender.mjs" } },
  },
  publicDir: false,
  logLevel: "warn",
});
