import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// GitHub Pages serves project sites from /<repo>/, so the build needs that
// base path in CI. Local dev and `vite preview` stay at the root.
export default defineConfig({
  plugins: [react()],
  base: process.env.GITHUB_PAGES ? "/relatorio-tecc/" : "/",
  server: {
    port: process.env.PORT ? Number(process.env.PORT) : 5173,
  },
  preview: {
    port: process.env.PORT ? Number(process.env.PORT) : 4173,
  },
});
