import path from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig } from "astro/config";
import vercel from "@astrojs/vercel";
import react from "@astrojs/react";
import tailwindcss from "@tailwindcss/vite";

const root = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  output: "server",
  adapter: vercel(),
  integrations: [react()],
  server: {
    port: 4322,
  },
  vite: {
    plugins: [tailwindcss()],
    resolve: {
      alias: {
        "@cosmic-letter/shared": path.resolve(root, "shared/src/index.ts"),
        "@": path.resolve(root, "src"),
      },
    },
  },
});
