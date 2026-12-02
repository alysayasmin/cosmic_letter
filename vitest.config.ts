import path from "node:path";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    alias: {
      "@cosmic-letter/shared": path.resolve(
        import.meta.dirname,
        "shared/src/index.ts",
      ),
    },
  },
  test: {
    environment: "node",
    include: ["src/tests/**/*.test.ts"],
  },
});
