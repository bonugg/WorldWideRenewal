import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  devIndicators: false,
  turbopack: {
    rules: {
      "globals.css": { loaders: ["@tailwindcss/turbopack"] },
    },
  },
};

export default nextConfig;
