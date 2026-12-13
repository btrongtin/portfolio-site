import AxeBuilder from "@axe-core/playwright"
import { expect, test, type Page } from "@playwright/test"

import vi from "../messages/vi.json" with { type: "json" }

const VIEWPORTS = [
  { name: "mobile", size: { width: 390, height: 844 }, road: 26 },
  { name: "desktop", size: { width: 1440, height: 900 }, road: 56 },
]

const DECORATIVE = ["L0", "L1", "L3"]

const banner = (page: Page) => page.getByRole("banner")

for (const { name, size, road } of VIEWPORTS) {
  test.describe(name, () => {
    test.use({ viewport: size })

    test("road width token", async ({ page }) => {
      await page.goto("/vi")
      const value = await page.evaluate(() =>
        getComputedStyle(document.documentElement)
          .getPropertyValue("--road-width")
          .trim()
      )
      expect(value).toBe(`${road}px`)
    })

    test("layers are decorative", async ({ page }) => {
      await page.goto("/vi")
      for (const layer of DECORATIVE) {
        const element = page.locator(`[data-layer="${layer}"]`)
        await expect(element).toHaveAttribute("aria-hidden", "true")
        await expect(element).toHaveCSS("pointer-events", "none")
      }
    })

    test("L3 is masked", async ({ page }) => {
      await page.goto("/vi")
      const composite = await page
        .locator('[data-layer="L3"]')
        .evaluate((element) => {
          const style = getComputedStyle(element)
          return (
            style.getPropertyValue("mask-composite") ||
            style.getPropertyValue("-webkit-mask-composite")
          )
        })
      expect(composite).toContain("exclude")
    })

    test("header inside frame", async ({ page }) => {
      await page.goto("/vi")
      const box = (await banner(page).boundingBox())!
      expect(box.y).toBeGreaterThanOrEqual(road)
      expect(box.x).toBeGreaterThanOrEqual(road)
    })

    test("header sticks", async ({ page }) => {
      await page.goto("/vi")
      await page.evaluate(() =>
        window.scrollTo({ top: 2000, behavior: "instant" })
      )
      expect(await page.evaluate(() => window.scrollY)).toBeGreaterThan(1000)
      const box = (await banner(page).boundingBox())!
      expect(Math.abs(box.y - road)).toBeLessThanOrEqual(1)
    })

    test("skip link", async ({ page }) => {
      await page.goto("/vi")
      // Parked above the viewport, so no shadow may bleed back into it.
      await expect(
        page.getByRole("link", { name: vi.a11y.skipToContent })
      ).toHaveCSS("box-shadow", "none")
      await page.keyboard.press("Tab")
      await expect(page.locator(":focus")).toHaveAccessibleName(
        vi.a11y.skipToContent
      )
      await expect(page.locator(":focus")).toBeInViewport()
      await page.keyboard.press("Enter")
      await expect(page).toHaveURL(/#main$/)
    })

    test("locale switch keeps hash", async ({ page }) => {
      await page.goto("/vi#saola-labs", { waitUntil: "networkidle" })
      await page.getByRole("button", { name: vi.locale.ariaLabel }).click()
      await expect(page).toHaveURL(/\/en#saola-labs$/)
    })

    test("locale switch keeps the night theme", async ({ page }) => {
      await page.addInitScript(() => localStorage.setItem("theme", "night"))
      await page.goto("/vi", { waitUntil: "networkidle" })
      await page.getByRole("button", { name: vi.locale.ariaLabel }).click()
      await expect(page.locator("html")).toHaveAttribute("lang", "en")
      await expect(page.locator("html")).toHaveClass(/\bdark\b/)
      await expect(page.locator("html")).toHaveCSS("color-scheme", "dark")
    })

    test("no horizontal overflow", async ({ page }) => {
      await page.goto("/vi")
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= window.innerWidth
        )
      ).toBe(true)
    })

    for (const theme of ["day", "night"]) {
      test(`axe (${theme})`, async ({ page }) => {
        await page.addInitScript(
          (value) => localStorage.setItem("theme", value),
          theme
        )
        await page.goto("/vi")
        const { violations } = await new AxeBuilder({ page })
          .withTags(["wcag2a", "wcag2aa"])
          .analyze()
        expect(violations).toEqual([])
      })
    }
  })
}
