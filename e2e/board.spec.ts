import { expect, test, type Locator, type Page } from "@playwright/test"

import vi from "../messages/vi.json" with { type: "json" }
import { companies } from "../src/content/companies"

const DESKTOP = { width: 1440, height: 900 }
const MOBILE = { width: 390, height: 844 }

const boards = (page: Page) => page.locator("[data-board]")
const sheets = (scope: Page | Locator) => scope.locator("button[data-project]")

const escapeRegExp = (text: string) =>
  text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")

const animationCount = (sheet: Locator) =>
  sheet
    .locator(".paper-sway")
    .evaluate((element) => element.getAnimations().length)

const isHovered = (sheet: Locator) =>
  sheet.evaluate((element) => element.matches(":hover"))

/** How many different left edges the sheets of one board have. */
const columns = (board: Locator) =>
  board
    .locator("li")
    .filter({ has: board.page().locator("button[data-project]") })
    .evaluateAll(
      (items) =>
        new Set(
          items.map((item) => Math.round(item.getBoundingClientRect().left))
        ).size
    )

for (const [name, size, columnCount] of [
  ["desktop", DESKTOP, 3],
  ["mobile", MOBILE, 1],
] as const) {
  test.describe(name, () => {
    test.use({ viewport: size })

    test.beforeEach(async ({ page }) => {
      await page.goto("/vi")
      await page.evaluate(() => document.fonts.ready)
    })

    test("three company boards", async ({ page }) => {
      await expect(boards(page)).toHaveCount(3)
      for (const [i, company] of companies.entries()) {
        const board = boards(page).nth(i)
        await expect(board.locator(`#${company.id}`)).toHaveCount(1)
        await expect(board).toHaveAttribute("data-route", "card")
      }
    })

    test("boards are opaque", async ({ page }) => {
      await expect(boards(page)).toHaveCount(3)
      expect(
        await boards(page).evaluateAll((elements) =>
          elements.map((element) => getComputedStyle(element).backdropFilter)
        )
      ).toEqual(["none", "none", "none"])
    })

    test("each project is a sheet", async ({ page }) => {
      for (const [i, company] of companies.entries()) {
        const items = sheets(boards(page).nth(i))
        await expect(items).toHaveCount(3)
        for (const [j, project] of company.projects.entries()) {
          const sheet = items.nth(j)
          await expect(sheet).toHaveAttribute("data-project", project.id)
          await expect(sheet).toContainText(project.name.vi)
          await expect(sheet).toContainText(project.impact.vi)
          await expect(sheet).toContainText(vi.project.illustration)
          await expect(sheet).toHaveAccessibleName(
            new RegExp(`^${escapeRegExp(project.name.vi)}`)
          )
        }
      }
    })

    test("sheets without art show a placeholder", async ({ page }) => {
      for (const id of ["saola-labs", "vietnam-silicon"]) {
        const items = sheets(page.locator(`#${id}`))
        await expect(items).toHaveCount(3)
        for (const sheet of await items.all()) {
          await expect(sheet.locator("img")).toHaveCount(0)
          await expect(
            sheet.locator("[data-illustration-placeholder]")
          ).toHaveCount(1)
        }
      }
    })

    test("sheet columns follow the board width", async ({ page }) => {
      await expect(boards(page)).toHaveCount(3)
      for (const board of await boards(page).all()) {
        expect(await columns(board)).toBe(columnCount)
      }
    })

    test("no console errors", async ({ page }) => {
      const errors: string[] = []
      page.on("console", (message) => {
        if (message.type() === "error") errors.push(message.text())
      })
      page.on("pageerror", (error) => errors.push(error.message))
      await page.reload()
      await expect(sheets(page)).toHaveCount(9)
      for (let ratio = 0; ratio <= 1; ratio += 0.1) {
        await page.evaluate(async (value) => {
          const max = document.documentElement.scrollHeight - window.innerHeight
          window.scrollTo({ top: value * max, behavior: "instant" })
          await new Promise((done) => requestAnimationFrame(done))
        }, ratio)
      }
      expect(errors).toEqual([])
    })
  })
}

test.describe("sheet motion", () => {
  test.use({ viewport: DESKTOP })

  test("sheet wobbles on hover", async ({ page }) => {
    await page.goto("/vi")
    const sheet = sheets(page).first()
    await sheet.hover()
    await expect.poll(() => animationCount(sheet)).toBeGreaterThan(0)
  })

  test("no wobble with reduced motion", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" })
    await page.goto("/vi")
    const sheet = sheets(page).first()
    await sheet.hover()
    await expect.poll(() => isHovered(sheet)).toBe(true)
    expect(await animationCount(sheet)).toBe(0)
  })

  test("keyboard focus: project order, a ring, no wobble", async ({ page }) => {
    await page.goto("/vi")
    const items = sheets(page.locator("#geocomply"))
    await items.first().focus()
    for (const [j, project] of companies[0].projects.entries()) {
      if (j > 0) await page.keyboard.press("Tab")
      const sheet = items.nth(j)
      await expect(sheet).toBeFocused()
      await expect(sheet).toHaveAttribute("data-project", project.id)
      await expect(sheet).toHaveCSS("outline-style", "solid")
      expect(await animationCount(sheet)).toBe(0)
    }
  })
})

test.describe("sheet on touch", () => {
  test.use({ hasTouch: true, isMobile: true, viewport: MOBILE })

  test("no wobble on touch", async ({ page }) => {
    await page.goto("/vi")
    const sheet = sheets(page).first()
    await sheet.tap()
    expect(await animationCount(sheet)).toBe(0)
  })
})
