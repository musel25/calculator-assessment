import js from "@eslint/js"
import globals from "globals"
import reactHooks from "eslint-plugin-react-hooks"
import reactRefresh from "eslint-plugin-react-refresh"
import tseslint from "typescript-eslint"
import { defineConfig, globalIgnores } from "eslint/config"

// Components that come from other projects stay as their authors wrote them, so we can update them later.
const REUSED_SOURCE = [
  "src/components/ui",
  "src/components/synthkit",
  "src/components/bevel",
  "src/lib/synthkit.tsx",
  "src/lib/glyphs.tsx",
]

export default defineConfig([
  globalIgnores(["dist", "coverage", ...REUSED_SOURCE]),
  {
    files: ["**/*.{ts,tsx}"],
    extends: [
      js.configs.recommended,
      tseslint.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      globals: globals.browser,
    },
    rules: {
      // Each design file also exports its description, next to its components.
      "react-refresh/only-export-components": "off",
    },
  },
])
