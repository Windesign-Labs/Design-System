import { fileURLToPath } from "node:url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig, defaultClientConditions } from "vite";

// Every component with its live demo, the problems found against the design principles and
// the proposed options (npm run build:audit). Relative paths, so it works from any folder.
export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: { conditions: ["windesign-source", ...defaultClientConditions] },
  base: "./",
  build: {
    outDir: "dist-audit",
    emptyOutDir: true,
    chunkSizeWarningLimit: 20000,
    rollupOptions: {
      input: { audit: fileURLToPath(new URL("./audit.html", import.meta.url)) },
      output: { inlineDynamicImports: false },
    },
  },
});
