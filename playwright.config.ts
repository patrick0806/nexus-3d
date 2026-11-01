import { defineConfig, devices } from "@playwright/test"

process.loadEnvFile?.()

const webBaseUrl = process.env.E2E_BASE_URL ?? "http://localhost:3000"

export default defineConfig({
  testDir: "./e2e",
  timeout: 45_000,
  expect: { timeout: 10_000 },
  fullyParallel: false,
  workers: 1,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 2 : 0,
  reporter: [
    ["list"],
    ["html", { outputFolder: "playwright-report", open: "never" }],
  ],
  globalSetup: "./e2e/global-setup.ts",
  use: {
    baseURL: webBaseUrl,
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
    video: "retain-on-failure",
    ...devices["Desktop Chrome"],
  },
  webServer: {
    command: "pnpm dev",
    url: webBaseUrl,
    reuseExistingServer: true,
    timeout: 120_000,
  },
  projects: [
    { name: "setup", testMatch: /auth\.setup\.ts/ },
    {
      name: "admin-setup",
      dependencies: ["setup"],
      testMatch: /admin\.setup\.ts/,
    },
    { name: "public", testMatch: /storefront\.spec\.ts/ },
    {
      name: "catalog",
      dependencies: ["setup"],
      testMatch: /(?:catalog|api)\.spec\.ts/,
    },
    {
      name: "authenticated",
      dependencies: ["setup"],
      testMatch: /(?:checkout|mvp-flows|authentication|payment-status)\.spec\.ts/,
    },
    {
      name: "admin",
      dependencies: ["admin-setup"],
      testMatch: /admin\.spec\.ts/,
    },
    {
      name: "coupon-checkout",
      dependencies: ["setup", "admin-setup"],
      testMatch: /coupon-checkout\.spec\.ts/,
    },
    {
      name: "security",
      dependencies: ["setup", "admin-setup"],
      testMatch: /security\/.*\.spec\.ts/,
    },
  ],
})
