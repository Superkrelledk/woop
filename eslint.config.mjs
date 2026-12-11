// =====================================================================
// ESLINT – tjekker koden for typiske fejl
// Køres med: npm run lint
// Normalt behøver du ikke røre denne fil.
// =====================================================================
import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals"; // Next.js' anbefalede regler
import nextTs from "eslint-config-next/typescript"; // regler for TypeScript

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Mapper og filer der IKKE skal tjekkes (de bliver lavet automatisk)
  globalIgnores([
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
]);

export default eslintConfig;
