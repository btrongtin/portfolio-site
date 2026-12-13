import { expect, test } from "@playwright/test"

// The default webServer builds without ENABLE_STYLEGUIDE.
test("styleguide is 404 without flag", async ({ page }) => {
  const res = await page.goto("/vi/styleguide")
  expect(res?.status()).toBe(404)
})
