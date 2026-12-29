import js from "@eslint/js"
import importX from "eslint-plugin-import-x"
import jsxA11y from "eslint-plugin-jsx-a11y"
import react from "eslint-plugin-react"
import reactHooks from "eslint-plugin-react-hooks"
import globals from "globals"
import tseslint from "typescript-eslint"

const visibleTextAttrs = [
  "aria-label",
  "aria-description",
  "aria-roledescription",
  "title",
  "alt",
  "placeholder",
]

export default tseslint.config(
  {
    ignores: [
      "**/dist/**",
      "**/storybook-static/**",
      "packages/core/src/vendor/**",
      "packages/react/src/styles/generated/**",
      "**/node_modules/**",
      "test-results/**",
      "playwright-report/**",
      "**/.next/**",
    ],
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    languageOptions: { globals: { ...globals.browser, ...globals.node } },
    plugins: { "import-x": importX },
    rules: {
      "@typescript-eslint/no-explicit-any": "error",
      "@typescript-eslint/no-unused-vars": ["error", { argsIgnorePattern: "^_", varsIgnorePattern: "^_" }],
      "import-x/no-default-export": "error",
    },
  },
  {
    files: ["packages/*/src/**/*.{ts,tsx}"],
    ...react.configs.flat.recommended,
    rules: { ...react.configs.flat.recommended.rules, ...react.configs.flat["jsx-runtime"].rules },
  },
  {
    files: ["packages/*/src/**/*.{ts,tsx}"],
    ...jsxA11y.flatConfigs.strict,
    rules: {
      ...jsxA11y.flatConfigs.strict.rules,
      "jsx-a11y/no-noninteractive-element-to-interactive-role": ["error", { fieldset: ["radiogroup"] }],
    },
  },
  {
    files: ["packages/*/src/**/*.{ts,tsx}"],
    plugins: { react, "react-hooks": reactHooks },
    settings: { react: { version: "19" } },
    rules: {
      ...reactHooks.configs.recommended.rules,
      "react/prop-types": "off",
      "react/no-danger": "error",
      "react/jsx-no-literals": [
        "error",
        { noStrings: true, ignoreProps: true, allowedStrings: ["·", "/", "…", "×", "-"] },
      ],
      "no-restricted-syntax": [
        "error",
        ...visibleTextAttrs.map((name) => ({
          selector: `JSXAttribute[name.name="${name}"] > Literal`,
          message: `"${name}" is read or shown to users: take it from messages (conventions.md §6).`,
        })),
      ],
    },
  },
  {
    files: ["**/*.test.{ts,tsx}", "**/*.stories.tsx", "e2e/**", "apps/docs/**"],
    rules: {
      "react/jsx-no-literals": "off",
      "no-restricted-syntax": "off",
      "jsx-a11y/no-autofocus": "off",
    },
  },
  {
    files: [
      "*.config.{js,ts}",
      ".size-limit.js",
      "**/*.d.ts",
      "**/.storybook/**",
      "**/*.stories.tsx",
      "**/tsdown.config.ts",
      "e2e/fixtures/**",
      "playwright.config.ts",
      "vitest.config.ts",
    ],
    rules: { "import-x/no-default-export": "off" },
  },
)
