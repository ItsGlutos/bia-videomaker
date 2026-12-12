import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { fileURLToPath } from "node:url";

const designTokens = fileURLToPath(new URL("../design-tokens", import.meta.url));
const siteRoot = fileURLToPath(new URL(".", import.meta.url));

export default defineConfig({
  // GitHub Pages serve o projeto em /<repo>/. Localmente fica na raiz.
  base: process.env.VITE_BASE ?? "/",
  plugins: [react()],
  server: {
    fs: {
      allow: [siteRoot, designTokens],
    },
  },
});
