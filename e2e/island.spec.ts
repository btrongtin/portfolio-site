import { expect, test, type Locator, type Page } from "@playwright/test"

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

      test("no zone labels", async ({ page }) => {
        for (const label of ["Chặng 1", "Công viên:", "Về nhà"]) {
          await expect(island(page)).not.toContainText(label)
        }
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

  // Every swaying tree costs a repaint each frame, so only a few do.
  test("only one tree in eight sways", async ({ page }) => {
    await openRoad(page)
    const trees = await page.locator('[data-decor="tree"]').count()
    const swaying = await page
      .locator('[data-decor="tree"] .decor-shape')
      .evaluateAll(
        (shapes) =>
          shapes.filter(
            (shape) => getComputedStyle(shape).animationName === "sway"
          ).length
      )
    expect(swaying).toBe(Math.ceil(trees / 8))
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

const bike = (page: Page) => page.locator("[data-bike]")

/** The bike wrapper is 0 x 0: its corner is the point on the road centre. */
const bikeOrigin = (page: Page) =>
  bike(page).evaluate((element) => {
    const box = element.getBoundingClientRect()
    return { x: box.left, y: box.top }
  })

async function openBike(page: Page, url = "/vi") {
  await page.goto(url)
  await page.evaluate(() => document.fonts.ready)
  await expect(bike(page)).toHaveAttribute("data-ready", "true")
  await frames(page)
}

async function scrollToRatio(page: Page, ratio: number) {
  await page.evaluate((value) => {
    const max = document.documentElement.scrollHeight - window.innerHeight
    window.scrollTo({ top: value * max, behavior: "instant" })
  }, ratio)
}

async function settleBike(page: Page) {
  await frames(page)
  await expect(bike(page)).toHaveAttribute("data-moving", "false")
}

async function expectBikeInViewport(page: Page) {
  const box = (await bike(page).locator(".bike-sprite").boundingBox())!
  const view = page.viewportSize()!
  expect(box.x).toBeGreaterThanOrEqual(0)
  expect(box.y).toBeGreaterThanOrEqual(0)
  expect(box.x + box.width).toBeLessThanOrEqual(view.width)
  expect(box.y + box.height).toBeLessThanOrEqual(view.height)
}

/** Where the road ends, in viewport coordinates. */
async function door(page: Page) {
  const house = (await page.locator('[data-route="house"]').boundingBox())!
  const desktop = page.viewportSize()!.width >= 768
  return {
    x: house.x + 0.52 * house.width,
    y: house.y + 0.936 * house.height + (desktop ? 96 : 72),
  }
}

async function expectParkedAtDoor(page: Page) {
  await settleBike(page)
  const origin = await bikeOrigin(page)
  const target = await door(page)
  expect(
    Math.hypot(origin.x - target.x, origin.y - target.y)
  ).toBeLessThanOrEqual(40)
  // The bike faces the door: left of the lane on desktop, right on mobile.
  const towardsDoor = page.viewportSize()!.width >= 768 ? "-1" : "1"
  await expect(bike(page)).toHaveAttribute("data-facing", towardsDoor)
}

/** Fakes the tab going to the background or coming back. */
const setHidden = (page: Page, hidden: boolean) =>
  page.evaluate((value) => {
    Object.defineProperty(document, "hidden", {
      configurable: true,
      get: () => value,
    })
    Object.defineProperty(document, "visibilityState", {
      configurable: true,
      get: () => (value ? "hidden" : "visible"),
    })
    document.dispatchEvent(new Event("visibilitychange"))
  }, hidden)

/** Play states of the CSS loops; the scripted tree shakes are not loops. */
const loopStates = (page: Page, selector: string) =>
  page.locator(selector).evaluateAll((elements) =>
    elements.flatMap((element) =>
      element
        .getAnimations()
        .filter((animation) => animation instanceof CSSAnimation)
        .map((animation) => animation.playState)
    )
  )

test.describe("bike", () => {
  test.use({ viewport: DESKTOP })

  for (const size of [
    DESKTOP,
    { width: 1280, height: 650 },
    MOBILE,
    { width: 360, height: 640 },
    // Phones held sideways and short windows: the hero is taller than these.
    { width: 844, height: 390 },
    { width: 1024, height: 500 },
  ]) {
    test(`bike visible at load (${size.width}x${size.height})`, async ({
      page,
    }) => {
      await page.setViewportSize(size)
      await openBike(page)
      await expectBikeInViewport(page)
      await expect(bike(page)).toHaveAttribute("aria-hidden", "true")
      if (size.width < 768) return
      const origin = await bikeOrigin(page)
      const art = await rect(route(page, "hero-art"))
      const land = await rect(island(page))
      expect(origin.x).toBeGreaterThanOrEqual(art.left)
      expect(origin.x).toBeLessThanOrEqual(art.right)
      expect(origin.y).toBeGreaterThanOrEqual(art.top)
      expect(origin.y).toBeLessThanOrEqual(art.bottom)
      expect(origin.x).toBeGreaterThanOrEqual(land.left + 0.5 * land.width)
      expect(origin.x).toBeLessThanOrEqual(land.left + 0.66 * land.width)
    })
  }

  for (const size of [DESKTOP, MOBILE]) {
    test(`bike parks at the door (${size.width})`, async ({ page }) => {
      await page.setViewportSize(size)
      await openBike(page)
      await scrollToRatio(page, 1)
      await expectParkedAtDoor(page)
    })
  }

  // The road leaves the start almost straight down; at the door it arrives on a
  // real slant, where leaning is correct.
  for (const size of [DESKTOP, MOBILE]) {
    test(`bike is level at the start (${size.width})`, async ({ page }) => {
      await page.setViewportSize(size)
      await openBike(page)
      const tilt = await bike(page).evaluate((element) => {
        const sprite = element.firstElementChild as HTMLElement
        return Number(/rotate\((.*?)deg/.exec(sprite.style.transform)![1])
      })
      expect(Math.abs(tilt)).toBeLessThanOrEqual(5)
    })
  }

  test("the start follows a shorter window", async ({ page }) => {
    await page.setViewportSize({ width: 1024, height: 500 })
    await openBike(page)
    await page.setViewportSize({ width: 1024, height: 400 })
    await expect(async () => {
      await expectBikeInViewport(page)
    }).toPass({ timeout: 3000 })
  })

  test("bike turns around", async ({ page }) => {
    await openBike(page)
    const ratio = await page.evaluate(() => {
      const path = document.querySelector<SVGPathElement>(
        "[data-road-surface]"
      )!
      const origin = path.ownerSVGElement!.getBoundingClientRect()
      const start = path.getPointAtLength(0).y
      const end = path.getPointAtLength(path.getTotalLength()).y
      const card = (id: string) =>
        document
          .getElementById(id)!
          .closest('[data-route="card"]')!
          .getBoundingClientRect()
      const gap = (card("journey").bottom + card("geocomply").top) / 2
      return (gap - origin.top - start) / (end - start)
    })

    await scrollToRatio(page, ratio)
    await settleBike(page)
    await expect(bike(page)).toHaveAttribute("data-facing", "-1")
    await scrollToRatio(page, ratio - 0.02)
    await settleBike(page)
    await expect(bike(page)).toHaveAttribute("data-facing", "1")
  })

  for (const url of ["/vi#contact", "/en#vietnam-silicon"]) {
    test(`deep link places the bike in view (${url})`, async ({ page }) => {
      await openBike(page, url)
      await page.waitForTimeout(500)
      await settleBike(page)
      expect(await page.evaluate(() => window.scrollY)).toBeGreaterThan(1000)
      await expectBikeInViewport(page)
    })
  }

  test("smoke while moving", async ({ page }) => {
    await openBike(page)
    await page.mouse.wheel(0, 1500)
    await page.waitForFunction(() =>
      [...document.querySelectorAll("[data-smoke] span")].some(
        (puff) => Number(getComputedStyle(puff).opacity) > 0
      )
    )
  })

  test("reduced motion", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" })
    await openBike(page)
    await scrollToRatio(page, 0.5)
    await frames(page)
    const before = await bikeOrigin(page)
    await page.waitForTimeout(300)
    const after = await bikeOrigin(page)
    expect(Math.abs(after.x - before.x)).toBeLessThanOrEqual(0.5)
    expect(Math.abs(after.y - before.y)).toBeLessThanOrEqual(0.5)
    expect(
      await page.evaluate(
        () =>
          document
            .getAnimations()
            .filter((animation) => animation.playState === "running").length
      )
    ).toBe(0)

    // Jumping straight to the end still faces the house.
    await scrollToRatio(page, 1)
    await expectParkedAtDoor(page)
  })

  test("pauses when the tab is hidden", async ({ page }) => {
    await openBike(page)
    const html = page.locator("html")

    await setHidden(page, true)
    await expect(html).toHaveAttribute("data-tab-hidden", "")
    const parked = await bikeOrigin(page)
    await scrollToRatio(page, 0.2)
    await page.waitForTimeout(300)
    const moved = await bikeOrigin(page)
    // Only the page scrolled under it; the bike did not ride anywhere.
    const scrolled = await page.evaluate(() => window.scrollY)
    expect(Math.abs(moved.y + scrolled - parked.y)).toBeLessThanOrEqual(1)

    await setHidden(page, false)
    await expect(html).not.toHaveAttribute("data-tab-hidden")
    await settleBike(page)
    expect((await bikeOrigin(page)).y).toBeGreaterThan(moved.y + 100)
  })

  test("CSS loops pause when the tab is hidden", async ({ page }) => {
    // The lamps only flicker at night.
    await page.addInitScript(() => localStorage.setItem("theme", "night"))
    await openBike(page)
    const loops = [".decor-sway", ".lamp"]
    const expectLoops = async (state: AnimationPlayState) => {
      for (const selector of loops) {
        const states = await loopStates(page, selector)
        expect(states.length).toBeGreaterThan(0)
        expect(new Set(states)).toEqual(new Set([state]))
      }
    }

    await setHidden(page, true)
    await expect(page.locator("html")).toHaveAttribute("data-tab-hidden", "")
    await expectLoops("paused")

    await setHidden(page, false)
    await expect(page.locator("html")).not.toHaveAttribute("data-tab-hidden")
    await expectLoops("running")
  })

  test("no console errors", async ({ page }) => {
    const errors: string[] = []
    page.on("console", (message) => {
      if (message.type() === "error") errors.push(message.text())
    })
    page.on("pageerror", (error) => errors.push(error.message))
    await openBike(page)
    for (let ratio = 0; ratio <= 1; ratio += 0.1) {
      await scrollToRatio(page, ratio)
      await frames(page)
    }
    await settleBike(page)
    expect(errors).toEqual([])
  })
})
