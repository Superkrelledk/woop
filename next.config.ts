// =====================================================================
// INDSTILLINGER FOR NEXT.JS
// Normalt behøver du ikke røre denne fil.
// =====================================================================
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Telefonen åbner dev-serveren via computerens IP på det lokale net (npm run dev:phone)
  allowedDevOrigins: ["192.168.*.*", "10.*.*.*", "172.*.*.*"],
  experimental: {
    agentFeedback: true, // lader AI-assistenter sende feedback om Next.js; skriver også en blok i AGENTS.md
  },
  // Nyere Next.js-funktioner til hurtigere sider (caching og forudindlæsning af links).
  // Appen har kun én side, så de betyder ikke meget her, men de kan blive stående.
  cacheComponents: true,
  partialPrefetching: true,
  // Får Tailwind til at virke: alle .css-filer sendes gennem Tailwind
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
