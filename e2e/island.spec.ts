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

const roadSurface = (page: Page) => page.locator("[data-road-surface]")

async function frames(page: Page) {
  await page.evaluate(
    () =>
      new Promise((done) =>
        requestAnimationFrame(() => requestAnimationFrame(done))
      )
  )
}

async function openRoad(page: Page, url = "/vi") {
  await page.goto(url)
  await page.evaluate(() => document.fonts.ready)
  await expect(roadSurface(page)).toHaveAttribute("d", /^M/)
  await frames(page)
}

async function waitForNewRoad(page: Page, previous: string) {
  await expect(roadSurface(page)).not.toHaveAttribute("d", previous)
  await frames(page)
}

/** Road points closer to a card or the house than the spec allows. */
function roadViolations(page: Page) {
  return page.evaluate(() => {
    const path = document.querySelector<SVGPathElement>("[data-road-surface]")!
    const origin = path.ownerSVGElement!.getBoundingClientRect()
    const half =
      parseFloat(
        getComputedStyle(document.documentElement).getPropertyValue(
          "--road-width"
        )
      ) / 2
    const obstacles = [
      ...document.querySelectorAll(
        '[data-route="card"], [data-route="hero-text"], [data-route="house"]'
      ),
    ].map((element) => {
      const box = element.getBoundingClientRect()
      const house = element.getAttribute("data-route") === "house"
      return {
        name: element.querySelector("section[id]")?.id ?? "house or hero",
        left: box.left,
        top: box.top,
        right: box.right,
        // Only the house above ground is solid; the yard below is not.
        bottom: house ? box.top + 0.936 * box.height : box.bottom,
      }
    })

    const violations: string[] = []
    const length = path.getTotalLength()
    for (let s = 0; s <= length; s += 8) {
      const point = path.getPointAtLength(s)
      const x = point.x + origin.left
      const y = point.y + origin.top
      for (const o of obstacles) {
        const distance = Math.hypot(
          Math.max(o.left - x, 0, x - o.right),
          Math.max(o.top - y, 0, y - o.bottom)
        )
        if (distance < half + 4 - 1) {
          violations.push(`${o.name}: ${distance.toFixed(1)}px at s=${s}`)
        }
      }
    }
    return violations
  })
}

test.describe("road", () => {
  test.use({ viewport: DESKTOP })

  test("road is drawn and decorative", async ({ page }) => {
    await openRoad(page)
    const svg = page.locator("[data-road]")
    await expect(svg).toHaveAttribute("aria-hidden", "true")
    const paths = await svg
      .locator("path")
      .evaluateAll((elements) => elements.map((el) => el.getAttribute("d")))
    expect(paths).toHaveLength(3)
    expect(paths[0]).toBeTruthy()
    expect(new Set(paths).size).toBe(1)
    const sizes = await page.evaluate(() => [
      document.querySelector("[data-road]")!.getBoundingClientRect().height,
      document.querySelector<HTMLElement>("[data-island]")!.offsetHeight,
    ])
    expect(Math.abs(sizes[0] - sizes[1])).toBeLessThanOrEqual(1)
  })

  for (const size of [DESKTOP, MOBILE]) {
    for (const locale of ["vi", "en"]) {
      test(`road keeps clear of content (${size.width}, ${locale})`, async ({
        page,
      }) => {
        await page.setViewportSize(size)
        await openRoad(page, `/${locale}`)
        expect(await roadViolations(page)).toEqual([])
      })
    }
  }

  // Between the md breakpoint and a wide screen the lanes are tightest.
  for (const width of [768, 900, 1100, 1920]) {
    test(`road keeps clear of content at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 })
      await openRoad(page)
      expect(await roadViolations(page)).toEqual([])
    })
  }

  test("road keeps clear of content at 320px", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 })
    await openRoad(page)
    expect(await roadViolations(page)).toEqual([])
  })

  test("resize rebuilds the road", async ({ page }) => {
    await openRoad(page)
    const before = (await roadSurface(page).getAttribute("d"))!
    await page.setViewportSize(MOBILE)
    await waitForNewRoad(page, before)
    expect(await roadViolations(page)).toEqual([])
  })

  test("recomputes when a card grows", async ({ page }) => {
    await openRoad(page)
    const before = (await roadSurface(page).getAttribute("d"))!
    await page.locator("#geocomply").evaluate((section) => {
      const card = section.closest<HTMLElement>('[data-route="card"]')!
      card.style.paddingBottom = "600px"
    })
    await waitForNewRoad(page, before)
    expect(await roadViolations(page)).toEqual([])
  })

  for (const size of [DESKTOP, MOBILE]) {
    test(`lamps and decor avoid content (${size.width})`, async ({ page }) => {
      await page.setViewportSize(size)
      await openRoad(page)
      expect(await page.locator('[data-decor="tree"]').count()).toBeGreaterThan(
        0
      )
      expect(await page.locator("[data-lamp]").count()).toBeGreaterThan(0)
      const overlaps = await page.evaluate(() => {
        const solid = [
          ...document.querySelectorAll(
            '[data-route="card"], [data-route="hero-text"], [data-route="house"]'
          ),
        ].map((element) => element.getBoundingClientRect())
        return [...document.querySelectorAll("[data-lamp], [data-decor]")]
          .map((element) => {
            const target = element.firstElementChild ?? element
            return target.getBoundingClientRect()
          })
          .filter((box) =>
            solid.some(
              (o) =>
                box.left < o.right &&
                o.left < box.right &&
                box.top < o.bottom &&
                o.top < box.bottom
            )
          ).length
      })
      expect(overlaps).toBe(0)
    })
  }

  test("vignette slots on desktop only", async ({ page }) => {
    await openRoad(page)
    const slots = page.locator("[data-vignette]")
    expect(await slots.count()).toBeGreaterThanOrEqual(1)
    for (const slot of await slots.all()) {
      expect((await slot.boundingBox())!.width).toBeGreaterThanOrEqual(220)
    }
    await page.setViewportSize(MOBILE)
    await expect(slots).toHaveCount(0)
  })
})
