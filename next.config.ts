import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
      // Las notas de ejemplo son Markdown real y se importan como texto.
      "*.md": { type: "text" },
    },
  },
};

export default nextConfig;
