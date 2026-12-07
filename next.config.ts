import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Telefonen åbner dev-serveren via PC'ens IP på det lokale net (npm run dev:phone)
  allowedDevOrigins: ["192.168.*.*", "10.*.*.*"],
  experimental: {
    agentFeedback: true,
  },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
