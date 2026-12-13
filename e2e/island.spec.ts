import { expect, test, type Locator, type Page } from "@playwright/test"

import vi from "../messages/vi.json" with { type: "json" }

const DESKTOP = { width: 1440, height: 900 }
const MOBILE = { width: 390, height: 844 }

const rect = async (locator: Locator) => {
  const box = (await locator.boundingBox())!
  return {
    ...box,
    left: box.x,
    top: box.y,
    right: box.x + box.width,
    bottom: box.y + box.height,
  }
}

const island = (page: Page) => page.locator("[data-island]")
const cards = (page: Page) => page.locator('[data-route="card"]')
const route = (page: Page, name: string) =>
  page.locator(`[data-route="${name}"]`)

test.describe("layout", () => {
  for (const [name, size] of [
    ["desktop", DESKTOP],
    ["mobile", MOBILE],
  ] as const) {
    const desktop = name === "desktop"

    test.describe(name, () => {
      test.use({ viewport: size })

      test.beforeEach(async ({ page }) => {
        await page.goto("/vi")
        await page.evaluate(() => document.fonts.ready)
      })

      test("zones in order", async ({ page }) => {
        expect(
          await page
            .locator("[data-zone]")
            .evaluateAll((zones) =>
              zones.map((zone) => zone.getAttribute("data-zone"))
            )
        ).toEqual(["beach", "park", "market", "fun", "city", "build", "home"])
      })

      test("cards alternate sides", async ({ page }) => {
        expect(
          await cards(page).evaluateAll((elements) =>
            elements.map((card) => [
              card.getAttribute("data-side"),
              card.querySelector("section[id]")?.id,
            ])
          )
        ).toEqual([
          ["left", "journey"],
          ["right", "geocomply"],
          ["left", "saola-labs"],
          ["right", "vietnam-silicon"],
          ["left", "foreword"],
          ["right", "contact"],
        ])
      })

      test("cards leave a road lane", async ({ page }) => {
        const land = await rect(island(page))
        const lane = desktop ? 0.3 * land.width : 48
        for (const card of await cards(page).all()) {
          const box = await rect(card)
          if ((await card.getAttribute("data-side")) === "left") {
            expect(box.right).toBeLessThanOrEqual(land.right - lane + 1)
          } else {
            expect(box.left).toBeGreaterThanOrEqual(land.left + lane - 1)
          }
        }
      })

      test("gaps between cards", async ({ page }) => {
        const boxes = []
        for (const card of await cards(page).all()) {
          boxes.push(await rect(card))
        }
        for (let i = 1; i < boxes.length; i++) {
          expect(boxes[i].top - boxes[i - 1].bottom).toBeGreaterThanOrEqual(
            (desktop ? 160 : 120) - 0.5
          )
        }
      })

      test("hero art placement", async ({ page }) => {
        const land = await rect(island(page))
        const art = await rect(route(page, "hero-art"))
        const text = await rect(route(page, "hero-text"))
        if (desktop) {
          const beach = await rect(page.locator('[data-zone="beach"]'))
          expect(art.left).toBeGreaterThanOrEqual(land.left + 0.4 * land.width)
          expect(Math.abs(art.height - beach.height)).toBeLessThanOrEqual(1)
        } else {
          expect(text.top - art.bottom).toBeGreaterThanOrEqual(76)
          expect(text.right).toBeLessThanOrEqual(land.right - 48)
        }
      })

      test("house beside contact", async ({ page }) => {
        const land = await rect(island(page))
        const house = await rect(route(page, "house"))
        const contact = await rect(cards(page).last())
        if (desktop) {
          expect(house.right).toBeLessThanOrEqual(contact.left - 82)
          expect(Math.abs(house.bottom - contact.bottom)).toBeLessThanOrEqual(2)
        } else {
          expect(house.top).toBeGreaterThanOrEqual(contact.bottom + 40)
          expect(house.left).toBeGreaterThanOrEqual(land.left + 56)
        }
      })

      test("decorative parts are hidden", async ({ page }) => {
        for (const part of ["hero-art", "house"]) {
          await expect(route(page, part)).toHaveAttribute("aria-hidden", "true")
          await expect(route(page, part)).toHaveCSS("pointer-events", "none")
        }
      })

      test("zone labels", async ({ page }) => {
        await expect(cards(page).nth(1)).toContainText(vi.zones.market)
      })
    })
  }
})
