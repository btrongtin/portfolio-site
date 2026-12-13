import { expect, test } from "@playwright/test"

import en from "../messages/en.json" with { type: "json" }
import vi from "../messages/vi.json" with { type: "json" }

const messages = { vi, en }

test('"/" redirects by Accept-Language', async ({ request }) => {
  for (const [header, locale] of [
    ["en-US,en;q=0.9", "en"],
    ["vi", "vi"],
    ["fr", "vi"],
  ]) {
    const res = await request.get("/", {
      headers: { "accept-language": header },
      maxRedirects: 0,
    })
    expect([307, 308], header).toContain(res.status())
    expect(res.headers()["location"], header).toMatch(new RegExp(`/${locale}$`))
  }
})

test("locale pages render", async ({ page }) => {
  for (const locale of ["vi", "en"]) {
    await page.goto(`/${locale}`)
    await expect(page.locator("html")).toHaveAttribute("lang", locale)
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Tín")
  }
})

test("unknown paths 404", async ({ page }) => {
  for (const path of ["/vi/abc", "/fr"]) {
    const res = await page.goto(path)
    expect(res?.status(), path).toBe(404)
    const locale = new URL(page.url()).pathname.split("/")[1] as "vi" | "en"
    await expect(page.getByText(messages[locale].notFound.title)).toBeVisible()
  }
})

test("hreflang alternates", async ({ page }) => {
  for (const [from, to] of [
    ["vi", "en"],
    ["en", "vi"],
  ]) {
    await page.goto(`/${from}`)
    await expect(
      page.locator(`link[rel="alternate"][hreflang="${to}"]`)
    ).toHaveAttribute("href", new RegExp(`/${to}$`))
  }
})
