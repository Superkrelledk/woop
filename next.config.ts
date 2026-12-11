// =====================================================================
// INDSTILLINGER FOR NEXT.JS
// Normalt behøver du ikke røre denne fil.
// =====================================================================
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    agentFeedback: true, // lader AI-assistenter sende feedback om Next.js; skriver også en blok i AGENTS.md
  },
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
