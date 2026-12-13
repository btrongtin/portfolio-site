import { defineConfig } from "@playwright/test"

import base from "./playwright.config"

/*
 * Manual performance runs: npx playwright test -c playwright.perf.config.ts
 * Set PERF_PORT when `npm run dev` already holds port 3000.
 */
const url = `http://localhost:${process.env.PERF_PORT ?? 3000}`

export default defineConfig({
  ...base,
  testDir: "e2e/perf",
  testIgnore: [],
  workers: 1,
  timeout: 120_000,
  // The default headless shell rasterises on the CPU; this one uses the GPU.
  use: { baseURL: url, channel: "chromium" },
  projects: [{ name: "chromium" }],
  webServer: {
    command: `npm run build && npm run start -- -p ${new URL(url).port}`,
    url,
    // Never measure a dev server that happens to be running.
    reuseExistingServer: false,
    timeout: 180_000,
  },
})
