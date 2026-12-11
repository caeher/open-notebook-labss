import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: { alias: { "@": fileURLToPath(new URL(".", import.meta.url)) } },
  plugins: [{
    name: "sample-markdown",
    load(id) {
      if (id.endsWith(".md")) return "export default " + JSON.stringify(readFileSync(id, "utf8"));
    },
  }],
  test: { include: ["tests/unit/**/*.test.{ts,tsx}"], environment: "jsdom" },
});
