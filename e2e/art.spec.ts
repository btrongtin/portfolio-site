import { expect, test, type Page } from "@playwright/test"

import en from "../messages/en.json" with { type: "json" }
import vi from "../messages/vi.json" with { type: "json" }

const DESKTOP = { width: 1440, height: 900 }

const art = (page: Page) => page.locator('[data-route="hero-art"]')
const day = (page: Page) => art(page).locator("img.hero-art-day")
const night = (page: Page) => art(page).locator("img.hero-art-night")
const lights = (page: Page) => art(page).locator("img.hero-art-lights")

const setTheme = (page: Page, theme: "day" | "night") =>
  page.addInitScript((value) => localStorage.setItem("theme", value), theme)

const currentSrc = (image: ReturnType<typeof day>) =>
  image.evaluate((element: HTMLImageElement) => element.currentSrc)

const loaded = (image: ReturnType<typeof day>) =>
  expect
    .poll(() =>
      image.evaluate(
        (element: HTMLImageElement) =>
          element.complete && element.naturalWidth > 0
      )
    )
    .toBe(true)

test.describe("hero art", () => {
  test.use({ viewport: DESKTOP })

  test("hero art follows the theme", async ({ page }) => {
    await setTheme(page, "day")
    await page.goto("/vi")
    await loaded(day(page))
    await expect(day(page)).toBeVisible()
    expect(await currentSrc(day(page))).toContain("hero-day")
    await expect(night(page)).toHaveCSS("display", "none")
    await expect(lights(page)).toHaveCSS("display", "none")

    await page.getByRole("button", { name: vi.theme.toNight }).click()
    await loaded(night(page))
    await loaded(lights(page))
    await expect(night(page)).toBeVisible()
    await expect(lights(page)).toBeVisible()
    expect(await currentSrc(night(page))).toContain("hero-night")
    expect(await currentSrc(lights(page))).toContain("hero-night-lights")
    await expect(day(page)).toHaveCSS("display", "none")
  })

  test("the other theme's hero is not downloaded", async ({ page }) => {
    const requests: string[] = []
    page.on("request", (request) => requests.push(request.url()))
    await setTheme(page, "day")
    await page.goto("/vi", { waitUntil: "networkidle" })
    await page.evaluate(async () => {
      const max = document.documentElement.scrollHeight
      for (let y = 0; y <= max; y += window.innerHeight / 2) {
        window.scrollTo({ top: y, behavior: "instant" })
        await new Promise((done) => requestAnimationFrame(done))
      }
    })
    await page.waitForLoadState("networkidle")
    expect(requests.filter((url) => url.includes("hero-day"))).not.toEqual([])
    expect(requests.filter((url) => url.includes("hero-night"))).toEqual([])

    await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }))
    await page.getByRole("button", { name: vi.theme.toNight }).click()
    await expect
      .poll(() => requests.filter((url) => url.includes("hero-night")).length)
      .toBeGreaterThan(0)
  })

  for (const theme of ["day", "night"] as const) {
    test(`the ${theme} painting is preloaded before any bundle`, async ({
      page,
    }) => {
      const requests: string[] = []
      page.on("request", (request) => requests.push(request.url()))
      await page.route("**/_next/static/**/*.js", (route) => route.abort())
      await setTheme(page, theme)
      await page.goto("/vi", { waitUntil: "networkidle" })

      const preload = page.locator('head link[rel="preload"][as="image"]')
      await expect(preload).toHaveCount(1)
      await expect(preload).toHaveAttribute(
        "imagesrcset",
        new RegExp(`hero-${theme}\\.`)
      )
      // The preload and the <img> pick the same file: one download.
      const painting = new RegExp(`hero-${theme}\\.`)
      expect(requests.filter((url) => painting.test(url))).toHaveLength(1)
    })
  }

  test("hero art keeps its route data", async ({ page }) => {
    await page.goto("/vi")
    await expect(art(page)).toHaveAttribute("aria-hidden", "true")
    const images = art(page).locator("img")
    await expect(images).toHaveCount(3)
    for (const image of await images.all()) {
      await expect(image).toHaveAttribute("alt", "")
    }
  })

  /*
   * Where the parked bike stands, as a fraction of the painting's width. The
   * open paving in the painting runs from the plants to the buildings on the
   * desktop layout, and up to the parked car on the mobile one.
   */
  for (const [width, height, from, to] of [
    [768, 900, 0.24, 0.47],
    [1024, 900, 0.24, 0.47],
    [1280, 900, 0.24, 0.47],
    [1440, 900, 0.24, 0.47],
    [1920, 900, 0.24, 0.47],
    [390, 844, 0.5, 0.6],
    [360, 640, 0.5, 0.6],
  ]) {
    test(`the bike parks on open ground (${width}x${height})`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height })
      await setTheme(page, "day")
      await page.goto("/vi")
      await page.evaluate(() => document.fonts.ready)
      const bike = page.locator("[data-bike]")
      await expect(bike).toHaveAttribute("data-ready", "true")
      await loaded(day(page))
      const x = await day(page).evaluate((element: HTMLImageElement) => {
        const frame = element.getBoundingClientRect()
        const scale = Math.max(
          frame.width / element.naturalWidth,
          frame.height / element.naturalHeight
        )
        const painted = element.naturalWidth * scale
        const position = getComputedStyle(element).objectPosition.split(" ")[0]
        const offset = position.endsWith("%")
          ? ((frame.width - painted) * parseFloat(position)) / 100
          : parseFloat(position)
        const origin = document
          .querySelector("[data-bike]")!
          .getBoundingClientRect()
        return (origin.left - frame.left - offset) / painted
      })
      expect(x).toBeGreaterThanOrEqual(from)
      expect(x).toBeLessThanOrEqual(to)
    })
  }
})

for (const [locale, messages] of [
  ["vi", vi],
  ["en", en],
] as const) {
  test(`footer credits the illustrations (${locale})`, async ({ page }) => {
    await page.goto(`/${locale}`)
    await expect(page.locator("footer")).toContainText(messages.footer.aiCredit)
  })
}
