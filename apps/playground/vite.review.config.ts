import { fileURLToPath } from "node:url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig, defaultClientConditions } from "vite";

// Every component with its live demo and a feedback box (npm run build:review), for
// reviewing the library one component at a time. Relative paths, so it works from any folder.
export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: { conditions: ["windesign-source", ...defaultClientConditions] },
  base: "./",
  build: {
    outDir: "dist-review",
    emptyOutDir: true,
    chunkSizeWarningLimit: 20000,
    rollupOptions: {
      input: { review: fileURLToPath(new URL("./review.html", import.meta.url)) },
      output: { inlineDynamicImports: false },
    },
  },
});
