import { expect, test, type Page } from "@playwright/test"

import vi from "../messages/vi.json" with { type: "json" }

test.use({ timezoneId: "Asia/Ho_Chi_Minh" })

const DAY = new Date("2026-01-01T10:00:00+07:00")
const NIGHT = new Date("2026-01-01T20:00:00+07:00")

const html = (page: Page) => page.locator("html")

test("stored night applies before any JS bundle", async ({ page }) => {
  await page.route("**/_next/static/**/*.js", (route) => route.abort())
  await page.addInitScript(() => localStorage.setItem("theme", "night"))
  await page.clock.setFixedTime(DAY)

  await page.goto("/vi")

  await expect(html(page)).toHaveClass(/\bdark\b/)
})

test.describe("time-based default", () => {
  test("night at 20:00", async ({ page }) => {
    await page.clock.install({ time: NIGHT })
    await page.goto("/vi")
    await expect(html(page)).toHaveClass(/\bdark\b/)
  })

  test("day at 10:00", async ({ page }) => {
    await page.clock.install({ time: DAY })
    await page.goto("/vi")
    await expect(html(page)).not.toHaveClass(/\bdark\b/)
  })
})

test("toggle switches and persists", async ({ page }) => {
  await page.clock.setFixedTime(DAY)
  await page.goto("/vi", { waitUntil: "networkidle" })

  await page.getByRole("button", { name: vi.theme.toNight }).click()
  await expect(html(page)).toHaveClass(/\bdark\b/)

  await page.reload({ waitUntil: "networkidle" })
  await expect(html(page)).toHaveClass(/\bdark\b/)

  await page.getByRole("button", { name: vi.theme.toDay }).click()
  await expect(html(page)).not.toHaveClass(/\bdark\b/)
})

test("toggle works with blocked storage", async ({ page }) => {
  const errors: Error[] = []
  page.on("pageerror", (error) => errors.push(error))
  await page.addInitScript(() => {
    Storage.prototype.getItem = () => {
      throw new Error("blocked")
    }
    Storage.prototype.setItem = () => {
      throw new Error("blocked")
    }
  })
  await page.clock.setFixedTime(DAY)
  await page.goto("/vi", { waitUntil: "networkidle" })

  await page.getByRole("button", { name: vi.theme.toNight }).click()

  await expect(html(page)).toHaveClass(/\bdark\b/)
  expect(errors).toEqual([])
})

test("choice survives a locale switch with blocked storage", async ({
  page,
}) => {
  await page.addInitScript(() => {
    Storage.prototype.getItem = () => {
      throw new Error("blocked")
    }
    Storage.prototype.setItem = () => {
      throw new Error("blocked")
    }
  })
  await page.clock.setFixedTime(DAY)
  await page.goto("/vi", { waitUntil: "networkidle" })
  await page.getByRole("button", { name: vi.theme.toNight }).click()

  await page.getByRole("button", { name: vi.locale.ariaLabel }).click()

  await expect(html(page)).toHaveAttribute("lang", "en")
  await expect(html(page)).toHaveClass(/\bdark\b/)
})
