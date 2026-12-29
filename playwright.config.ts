import { defineConfig, devices } from "@playwright/test"

const port = Number(process.env.PORT ?? 6007)
const visualOnly = process.argv.includes("--project=visual")

export default defineConfig({
  testDir: "e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["github"], ["html", { open: "never" }]] : "list",
  use: { baseURL: `http://localhost:${port}`, trace: "retain-on-failure" },
  snapshotPathTemplate: "e2e/__screenshots__/{testFilePath}/{arg}{ext}",
  expect: { toHaveScreenshot: { maxDiffPixelRatio: 0.001, animations: "disabled" } },
  projects: [
    { name: "chromium", testMatch: /.*\.spec\.ts/, use: { ...devices["Desktop Chrome"] } },
    { name: "firefox", testMatch: /.*\.spec\.ts/, use: { ...devices["Desktop Firefox"] } },
    { name: "webkit", testMatch: /.*\.spec\.ts/, use: { ...devices["Desktop Safari"] } },
    { name: "visual", testMatch: /.*\.visual\.ts/, use: { ...devices["Desktop Chrome"] } },
  ],
  webServer: [
    {
      command: `${process.env.STORYBOOK_BUILT ? "" : "pnpm build-storybook && "}npx vite preview --outDir apps/docs/storybook-static --port ${port} --strictPort`,
      port,
      reuseExistingServer: !process.env.CI,
      timeout: 300_000,
    },
    ...(visualOnly
      ? []
      : [
          {
            command:
              "pnpm build && pnpm --filter fixture-vite build && pnpm --filter fixture-next build && (pnpm --filter fixture-vite serve & pnpm --filter fixture-next serve)",
            port: 6009,
            reuseExistingServer: !process.env.CI,
            timeout: 600_000,
            env: { NEXT_TELEMETRY_DISABLED: "1" },
          },
        ]),
  ],
})
