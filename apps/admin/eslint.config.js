import js from "@eslint/js";
import globals from "globals";
import reactHooks from "eslint-plugin-react-hooks";
import reactRefresh from "eslint-plugin-react-refresh";
import tseslint from "typescript-eslint";

const CROSS_APP_MESSAGE =
  "Cross-app import detected. Client and Admin apps must remain completely isolated. Move shared logic to @amanotes/shared.";

export default tseslint.config(
  { ignores: ["dist", "node_modules"] },
  {
    extends: [js.configs.recommended, ...tseslint.configs.recommended],
    files: ["**/*.{ts,tsx}"],
    languageOptions: {
      ecmaVersion: 2020,
      globals: globals.browser,
    },
    plugins: {
      "react-hooks": reactHooks,
      "react-refresh": reactRefresh,
    },
    rules: {
      ...reactHooks.configs.recommended.rules,
      "react-refresh/only-export-components": ["warn", { allowConstantExport: true }],
      "@typescript-eslint/no-unused-vars": "off",

      // ─── PHASE 4: HARD CROSS-APP IMPORT ISOLATION ───────────────────────────
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: [
                "**/apps/client/**",
                "../../../apps/client/**",
                "../../client/**",
                "../client/**",
              ],
              message: CROSS_APP_MESSAGE,
            },
          ],
        },
      ],
    },
  },
);
