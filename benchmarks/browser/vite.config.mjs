import { defineConfig } from "vite";
import { resolve } from "node:path";

export default defineConfig(({mode}) => ({
  build: {
    outDir: mode === "utility" ? "dist-utility" : "dist",
    rollupOptions: { input: resolve(mode === "utility" ? "utility.html" : "index.html") }
  }
}));
