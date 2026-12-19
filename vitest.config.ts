import react from "@vitejs/plugin-react"
import { playwright } from "@vitest/browser-playwright"
import { defineConfig } from "vitest/config"
import { aliases } from "./vite.shared.ts"

const vendor = "packages/core/src/vendor/zag"

export default defineConfig({
  resolve: { alias: aliases },
  optimizeDeps: {
    include: [
      "@internationalized/number",
      "@floating-ui/dom",
      "proxy-compare",
      "react-dom/client",
      "react-dom/server",
    ],
  },
  test: {
    projects: [
      {
        extends: true,
        plugins: [react()],
        test: {
          name: "unit",
          globals: true,
          include: ["packages/*/src/**/*.test.{ts,tsx}"],
          exclude: [`${vendor}/**`],
          setupFiles: ["./vitest.setup.ts"],
          browser: {
            enabled: true,
            headless: true,
            provider: playwright(),
            instances: [{ browser: "chromium" }],
            screenshotFailures: false,
          },
        },
      },
      {
        extends: true,
        test: {
          name: "vue-spike",
          globals: true,
          include: ["spikes/vue/**/*.test.ts"],
          setupFiles: ["./vitest.setup.ts"],
          browser: {
            enabled: true,
            headless: true,
            provider: playwright(),
            instances: [{ browser: "chromium" }],
            screenshotFailures: false,
          },
        },
      },
      {
        extends: true,
        test: {
          name: "vendor",
          globals: true,
          include: [`${vendor}/*/tests/**/*.test.ts`],
          exclude: [`${vendor}/react/**`, `${vendor}/vanilla/**`, `${vendor}/vue/**`],
        },
      },
      {
        extends: true,
        plugins: [react()],
        test: {
          name: "vendor-jsdom",
          globals: true,
          environment: "jsdom",
          css: false,
          retry: 2,
          include: [`${vendor}/{react,vanilla,vue}/tests/**/*.test.{ts,tsx}`],
          setupFiles: [`${vendor}/react/vitest.setup.ts`],
        },
      },
    ],
  },
})
