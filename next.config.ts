import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // End-to-end tests use their own folder so they can run beside `npm run dev`.
  distDir: process.env.NEXT_DIST_DIR ?? ".next",
  turbopack: {
    root: import.meta.dirname,
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
