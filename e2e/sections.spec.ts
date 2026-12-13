import AxeBuilder from "@axe-core/playwright"
import { expect, test, type Page } from "@playwright/test"

import en from "../messages/en.json" with { type: "json" }
import vi from "../messages/vi.json" with { type: "json" }

/** The floating header: its inset from the top plus its height. */
const HEADER_BOTTOM = 12 + 64
const COMPANY_IDS = ["geocomply", "saola-labs", "vietnam-silicon"]

/** Waits until smooth scrolling has stopped. */
async function settle(page: Page) {
  await page.waitForFunction(
    () =>
      new Promise((resolve) => {
        const before = window.scrollY
        setTimeout(() => resolve(window.scrollY === before), 200)
      })
  )
}

async function expectBelowHeader(page: Page, id: string) {
  const heading = page.locator(`#${id} h2`)
  await expect(heading).toBeInViewport()
  const box = (await heading.boundingBox())!
  expect(box.y).toBeGreaterThanOrEqual(HEADER_BOTTOM)
}

test("section order", async ({ page }) => {
  await page.goto("/vi")
  const ids = await page
    .locator("section[id]")
    .evaluateAll((sections) => sections.map((section) => section.id))
  expect(ids).toEqual([
    "hero",
    "journey",
    ...COMPANY_IDS,
    "foreword",
    "contact",
  ])
})

test("single h1", async ({ page }) => {
  await page.goto("/vi")
  await expect(page.locator("h1")).toHaveCount(1)
  for (const [id, name] of [
    ["geocomply", "Geocomply"],
    ["saola-labs", "Saola Labs"],
    ["vietnam-silicon", "Vietnam Silicon"],
  ]) {
    await expect(page.locator(`#${id} h2`)).toHaveText(name)
  }
})

test("vi copy", async ({ page }) => {
  await page.goto("/vi")
  await expect(page.locator("#hero")).toContainText("Xin chào, mình là")
  await expect(page.locator("#hero")).toContainText(
    "Frontend Engineer, 4+ năm kinh nghiệm"
  )
  await expect(page.locator("#geocomply")).toContainText("05/2022 – 06/2024")
  await expect(page.locator("#geocomply")).toContainText("Full Stack Engineer")
  await expect(page.locator("#vietnam-silicon")).toContainText("05/2025 – nay")

  await page.goto("/en")
  await expect(page.locator("#vietnam-silicon")).toContainText(
    "05/2025 – Present"
  )
})

test("no middle dot separators", async ({ page }) => {
  for (const locale of ["vi", "en"]) {
    await page.goto(`/${locale}`)
    expect(await page.title()).not.toContain("·")
    expect(await page.locator("body").textContent()).not.toContain("·")
  }
})

test("CV link", async ({ page }) => {
  await page.goto("/vi")
  const link = page.getByRole("link", { name: vi.hero.cta.cv })
  await expect(link).toHaveAttribute("href", "https://example.com/cv")
  await expect(link).toHaveAttribute("target", "_blank")
  await expect(link).toHaveAttribute("rel", /noopener/)
  await expect(link).toHaveAccessibleName(
    `${vi.hero.cta.cv} ${vi.a11y.opensInNewTab}`
  )
})

test("contact links", async ({ page }) => {
  await page.goto("/vi")
  for (const href of [
    "mailto:btrongtin891@gmail.com",
    "https://github.com/btrongtin",
    "https://linkedin.com/in/tinbuitrong",
  ]) {
    await expect(page.locator(`#contact a[href="${href}"]`), href).toBeVisible()
  }
})

test("no phone number", async ({ page }) => {
  for (const locale of ["vi", "en"]) {
    await page.goto(`/${locale}`)
    expect(await page.content()).not.toMatch(/0828\s?582\s?484/)
  }
})

test("map slot navigates", async ({ page }) => {
  await page.goto("/vi")
  await page
    .locator("#journey")
    .getByRole("link", { name: /Geocomply/ })
    .click()
  await expect(page).toHaveURL(/#geocomply$/)
  await settle(page)
  await expectBelowHeader(page, "geocomply")
})

test('slot "?" goes to contact', async ({ page }) => {
  await page.goto("/vi")
  await page
    .locator("#journey")
    .getByRole("link", { name: new RegExp(vi.journey.next.title) })
    .click()
  await expect(page).toHaveURL(/#contact$/)
})

test("map tab order is chronological", async ({ page }) => {
  await page.goto("/vi")
  await page.locator("#journey a[data-map-node]").first().focus()
  const hrefs: (string | null)[] = []
  for (let i = 0; i < 4; i++) {
    if (i > 0) await page.keyboard.press("Tab")
    hrefs.push(await page.locator(":focus").getAttribute("href"))
  }
  expect(hrefs).toEqual([
    "#geocomply",
    "#saola-labs",
    "#vietnam-silicon",
    "#contact",
  ])
})

test("map visual placement", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto("/vi")
  const box = async (href: string) =>
    (await page.locator(`#journey a[href="${href}"]`).boundingBox())!
  const next = await box("#contact")
  const vietnam = await box("#vietnam-silicon")
  const geocomply = await box("#geocomply")
  const saola = await box("#saola-labs")
  const centre = (b: typeof next) => ({
    x: b.x + b.width / 2,
    y: b.y + b.height / 2,
  })

  expect(geocomply.x).toBeLessThan(saola.x)
  expect(geocomply.y).toBeGreaterThan(vietnam.y)
  expect(Math.abs(centre(saola).y - centre(geocomply).y)).toBeLessThan(5)
  expect(Math.abs(centre(vietnam).x - centre(saola).x)).toBeLessThan(5)
  expect(Math.abs(centre(next).y - centre(vietnam).y)).toBeLessThan(5)
  expect(next.x).toBeLessThan(vietnam.x)
})

test.describe("map on mobile", () => {
  test.use({ viewport: { width: 390, height: 844 } })

  test("nodes keep full names; the legend is decoration", async ({ page }) => {
    await page.goto("/vi")
    const journey = page.locator("#journey")
    for (const [name, year] of [
      ["Geocomply", "2022"],
      ["Saola Labs", "2024"],
      ["Vietnam Silicon", "2025"],
    ]) {
      await expect(
        journey.getByRole("link", { name: new RegExp(`${name}.*${year}`) })
      ).toBeVisible()
    }
    const legend = journey.locator("[data-map-legend]")
    await expect(legend).toBeVisible()
    await expect(legend).toHaveAttribute("aria-hidden", "true")
    await expect(legend.locator("a")).toHaveCount(0)
  })
})

test("dashed route arrows", async ({ page }) => {
  await page.goto("/vi")
  await expect(
    page.locator("#journey svg:has([data-map-arrow])")
  ).toHaveAttribute("aria-hidden", "true")
  await expect(page.locator("#journey [data-map-arrow]")).toHaveCount(3)
})

test("deep link not hidden by header", async ({ page }) => {
  await page.goto("/en#vietnam-silicon")
  await page.waitForTimeout(500)
  await settle(page)
  await expectBelowHeader(page, "vietnam-silicon")
})

test.describe("narrow viewport", () => {
  test.use({ viewport: { width: 320, height: 640 } })

  for (const locale of ["vi", "en"]) {
    test(`no overflow at 320px (${locale})`, async ({ page }) => {
      await page.goto(`/${locale}`)
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= window.innerWidth
        )
      ).toBe(true)
      // Cards clip their overflow, so the page width alone would not show it.
      const clipped = await page
        .locator("main *, footer *")
        .evaluateAll((elements) =>
          elements
            .filter(
              (element) =>
                !element.closest(".sr-only") &&
                !element.closest('[aria-hidden="true"]') &&
                element.getBoundingClientRect().right >
                  document.documentElement.clientWidth - 10
            )
            .map((element) => element.textContent?.slice(0, 40))
        )
      expect(clipped).toEqual([])
    })
  }
})

test("private project placeholder", async ({ page }) => {
  await page.goto("/vi")
  const cards = page.locator('[data-project-visibility="private"]')
  await expect(cards).toHaveCount(9)
  for (const card of await cards.all()) {
    await expect(card).toContainText(vi.project.illustration)
    await expect(card.getByRole("link", { name: vi.project.view })).toHaveCount(
      0
    )
  }
})

test.describe("axe on full page", () => {
  for (const theme of ["day", "night"]) {
    for (const locale of ["vi", "en"]) {
      test(`${locale} ${theme}`, async ({ page }) => {
        await page.addInitScript(
          (value) => localStorage.setItem("theme", value),
          theme
        )
        await page.goto(`/${locale}`)
        await expect(page.locator("#contact")).toContainText(
          (locale === "vi" ? vi : en).contact.body
        )
        const { violations } = await new AxeBuilder({ page })
          .withTags(["wcag2a", "wcag2aa"])
          .analyze()
        expect(violations).toEqual([])
      })
    }
  }
})
