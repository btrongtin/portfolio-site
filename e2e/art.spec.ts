import { expect, test, type Page } from "@playwright/test"

import en from "../messages/en.json" with { type: "json" }
import vi from "../messages/vi.json" with { type: "json" }
import bikeArt from "../src/assets/art/bike/bike.json" with { type: "json" }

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
    expect(
      requests.filter((url) => url.includes("vignette-a-day"))
    ).not.toEqual([])
    expect(requests.filter((url) => url.includes("vignette-a-night"))).toEqual(
      []
    )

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
   * Where the bike's wheels stand, in fractions of the painting. Read off the
   * art (1142 x 642 after the watermark crop):
   * - desktop: the concrete lot, clear of the plants and the buildings;
   * - phones: the tiled paving below the shop, between the planter and the car
   *   (the facade ends at y 560, 0.87);
   * - short windows: sand or the lot, below the sea (y 400, 0.62) and, at
   *   1024x500, clear of the wall under the stairs (its foot is at y 525, 0.82).
   */
  const LOT = { x: [0.24, 0.47], y: [0.83, 0.93] }
  const PAVING = { x: [0.56, 0.63], y: [0.9, 0.98] }
  const SHORE = { x: [0.2, 0.47], y: [0.68, 0.93] }
  const BELOW_STAIRS = { x: [0.38, 0.47], y: [0.84, 0.93] }

  for (const [width, height, ground] of [
    [768, 900, LOT],
    [1024, 900, LOT],
    [1280, 900, LOT],
    [1440, 900, LOT],
    [1920, 900, LOT],
    [320, 640, PAVING],
    [360, 640, PAVING],
    [390, 844, PAVING],
    [430, 932, PAVING],
    [844, 390, SHORE],
    [1024, 500, BELOW_STAIRS],
  ] as const) {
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
      const spot = () =>
        day(page).evaluate((element: HTMLImageElement) => {
          const frame = element.getBoundingClientRect()
          const scale = Math.max(
            frame.width / element.naturalWidth,
            frame.height / element.naturalHeight
          )
          const painted = [
            element.naturalWidth * scale,
            element.naturalHeight * scale,
          ]
          // Each value is px, %, or calc(% - px).
          const [left, top] = getComputedStyle(element)
            .objectPosition.match(/calc\([^)]*\)|\S+/g)!
            .map((value, axis) => {
              const free = [frame.width, frame.height][axis] - painted[axis]
              const percent = /(-?[\d.]+)%/.exec(value)
              const px = /(- |-)?([\d.]+)px/.exec(value)
              return (
                (percent ? (Number(percent[1]) / 100) * free : 0) +
                (px ? (px[1] ? -1 : 1) * Number(px[2]) : 0)
              )
            })
          const origin = document
            .querySelector("[data-bike]")!
            .getBoundingClientRect()
          return {
            x: (origin.left - frame.left - left) / painted[0],
            y: (origin.top - frame.top - top) / painted[1],
          }
        })
      const { x, y } = await spot()
      expect(x).toBeGreaterThanOrEqual(ground.x[0])
      expect(x).toBeLessThanOrEqual(ground.x[1])
      expect(y).toBeGreaterThanOrEqual(ground.y[0])
      expect(y).toBeLessThanOrEqual(ground.y[1])
    })
  }
})

test("bike sprite is layered art", async ({ page }) => {
  await page.setViewportSize(DESKTOP)
  await page.goto("/vi")
  const sprite = page.locator(".bike-sprite")
  const images = sprite.locator("img")
  await expect(images).toHaveCount(bikeArt.layers.length)
  await expect(sprite.locator("svg")).toHaveCount(0)
  for (const image of await images.all()) await loaded(image)

  const layers = await images.evaluateAll((elements) =>
    (elements as HTMLImageElement[]).map((image) => ({
      src: image.getAttribute("src")!,
      alt: image.getAttribute("alt"),
      loading: image.loading,
      // Layout boxes, free of the sprite's scale, flip and lean.
      x: image.offsetLeft,
      y: image.offsetTop,
      width: image.offsetWidth,
      height: image.offsetHeight,
    }))
  )
  const scale = 72 / bikeArt.frame.width
  // Bottom layer first, in the manifest's order.
  bikeArt.layers.forEach((layer, index) => {
    const image = layers[index]
    expect(image.src).toContain(`/${layer.id}.`)
    // The file itself is sent, not a next/image variant.
    expect(image.src).not.toContain("/_next/image")
    expect(image.alt).toBe("")
    expect(image.loading).toBe("eager")
    for (const key of ["x", "y", "width", "height"] as const)
      expect(Math.abs(image[key] - layer[key] * scale)).toBeLessThanOrEqual(1)
  })

  expect(
    await sprite.evaluate((element: HTMLElement) => [
      element.offsetWidth,
      element.offsetHeight,
    ])
  ).toEqual([72, 62])
  const left = Math.min(...layers.map((layer) => layer.x))
  const right = Math.max(...layers.map((layer) => layer.x + layer.width))
  expect(Math.abs(right - left - 72)).toBeLessThanOrEqual(1)
  // The tyres touch the road 60px down the frame, as the placeholder's did.
  const foot = Math.max(...layers.map((layer) => layer.y + layer.height))
  expect(Math.abs(foot - 60)).toBeLessThanOrEqual(1)

  let bytes = 0
  for (const { src } of layers)
    bytes += (await (await page.request.get(src)).body()).length
  expect(bytes).toBeLessThanOrEqual(35 * 1024)
})

test("bike sprite is dimmed at night only", async ({ page }) => {
  await setTheme(page, "day")
  await page.goto("/vi")
  const frame = page.locator(".bike-frame")
  await expect(frame).toHaveCSS("filter", "brightness(1)")

  await page.getByRole("button", { name: vi.theme.toNight }).click()
  await expect(frame).toHaveCSS("filter", "brightness(0.8)")
})

test("market zone has its texture", async ({ page }) => {
  await page.setViewportSize(DESKTOP)
  await page.goto("/vi")
  const zone = page.locator('[data-zone="market"]')
  const texture = await zone.evaluate((element) => {
    const style = getComputedStyle(element, "::before")
    return {
      image: style.backgroundImage,
      size: style.backgroundSize,
      pointerEvents: style.pointerEvents,
    }
  })
  expect(texture.image).toContain("/art/textures/market-tiles.webp")
  expect(texture.size).toBe("256px 256px")
  expect(texture.pointerEvents).toBe("none")
  // The zone gradient stays underneath, and the file is really there.
  await expect(zone).toHaveCSS("background-image", /linear-gradient/)
  const file = await page.request.get("/art/textures/market-tiles.webp")
  expect(file.headers()["content-type"]).toBe("image/webp")

  // Let the texture take hits, so elementFromPoint sees the painting order.
  await page.addStyleTag({
    content: '[data-zone="market"]::before { pointer-events: auto !important }',
  })
  const onTop = await zone.locator("[data-board]").evaluate((board) => {
    board.scrollIntoView({ block: "center", behavior: "instant" })
    const paper = board.querySelector(".board-paper")!.getBoundingClientRect()
    const hit = document.elementFromPoint(
      paper.left + paper.width / 2,
      Math.min(paper.top + paper.height / 2, window.innerHeight - 1)
    )
    return board.contains(hit)
  })
  expect(onTop).toBe(true)
})

test("market vignette is painted", async ({ page }) => {
  await page.setViewportSize(DESKTOP)
  await setTheme(page, "day")
  await page.goto("/vi")
  const vignette = page.locator('[data-vignette="market"]')
  const painting = vignette.locator("img.vignette-day")
  const dark = vignette.locator("img.vignette-night")
  const glow = vignette.locator("img.vignette-lights")
  await vignette.scrollIntoViewIfNeeded()

  await loaded(painting)
  await expect(painting).toBeVisible()
  expect(await currentSrc(painting)).toContain("vignette-a-day")
  await expect(dark).toHaveCSS("display", "none")
  await expect(glow).toHaveCSS("display", "none")
  await expect(vignette.locator("img")).toHaveCount(3)
  for (const image of await vignette.locator("img").all()) {
    await expect(image).toHaveAttribute("alt", "")
    await expect(image).toHaveAttribute("loading", "lazy")
    await expect(image).toHaveCSS("object-fit", "cover")
  }
  await expect(
    page.locator('[aria-hidden="true"]').filter({ has: vignette })
  ).not.toHaveCount(0)
  // The painting replaces the placeholder tint, and stays masked.
  await expect(vignette).toHaveCSS("background-color", "rgba(0, 0, 0, 0)")
  await expect(vignette).toHaveCSS("mask-image", /radial-gradient/)
  // Only the market has art so far.
  await expect(
    page.locator('[data-vignette]:not([data-vignette="market"]) img')
  ).toHaveCount(0)
  expect(
    await page.locator('[data-vignette]:not([data-vignette="market"])').count()
  ).toBeGreaterThan(0)

  await page.getByRole("button", { name: vi.theme.toNight }).click()
  await loaded(dark)
  await loaded(glow)
  await expect(dark).toBeVisible()
  await expect(glow).toBeVisible()
  expect(await currentSrc(dark)).toContain("vignette-a-night")
  expect(await currentSrc(glow)).toContain("vignette-a-night-lights")
  await expect(painting).toHaveCSS("display", "none")
})

test("market decor is painted", async ({ page }) => {
  await page.setViewportSize(DESKTOP)
  await setTheme(page, "day")
  await page.goto("/vi")
  await page.evaluate(() => document.fonts.ready)
  // Not data-zone: that would be measured and styled as a zone.
  const market = page.locator('[data-decor][data-decor-zone="market"]')
  const others = page.locator('[data-decor]:not([data-decor-zone="market"])')
  await expect(market).not.toHaveCount(0)
  await expect(others).not.toHaveCount(0)
  await expect(page.locator("[data-decor][data-zone]")).toHaveCount(0)

  await expect(market.locator("img")).toHaveCount(await market.count())
  await expect(others.locator("img")).toHaveCount(0)
  await expect(others.locator(".decor-ground")).toHaveCount(0)

  const items = await market.evaluateAll((elements) =>
    elements.map((element) => {
      const image = element.querySelector("img")!
      const shape = element.querySelector(".decor-shape")!
      const ground = element.querySelector<HTMLElement>(".decor-ground")!
      const box = element.getBoundingClientRect()
      return {
        kind: element.getAttribute("data-decor"),
        src: image.getAttribute("src")!,
        alt: image.getAttribute("alt"),
        loading: image.loading,
        inShape: shape.contains(image),
        // The shadow stays put while the tree sways.
        groundInShape: shape.contains(ground),
        groundAnimation: getComputedStyle(ground).animationName,
        // The scene's size, and what the image is rendered at.
        placed: Number(image.getAttribute("width")),
        width: parseFloat(getComputedStyle(image).width),
        height: parseFloat(getComputedStyle(image).height),
        ground: {
          width: ground.offsetWidth / box.width,
          height: ground.offsetHeight / box.height,
          // How far its centre sits right of the foot.
          lean: (ground.offsetLeft + ground.offsetWidth / 2) / box.width - 0.5,
        },
      }
    })
  )
  for (const item of items) {
    expect(item.alt).toBe("")
    expect(item.loading).toBe("lazy")
    expect(item.inShape).toBe(true)
    expect(item.groundInShape).toBe(false)
    expect(item.groundAnimation).toBe("none")
    expect(item.width).toBeCloseTo(item.placed, 0)
    expect(item.height).toBeCloseTo(item.placed, 0)
    // The file itself is sent, not a next/image variant.
    expect(item.src).not.toContain("/_next/image")
    // offset* values are whole pixels of a box that can be 28px.
    expect(item.ground.width).toBeCloseTo(0.7, 1)
    expect(item.ground.height).toBeCloseTo(0.16, 1)
    expect(item.ground.lean).toBeCloseTo(0.1, 1)
  }

  // The two trees take turns; the building has its own painting.
  const trees = items.filter((item) => item.kind === "tree")
  expect(trees.length).toBeGreaterThan(1)
  trees.forEach((tree, index) => {
    expect(tree.src).toContain(index % 2 === 0 ? "tree-round" : "tree-blossom")
  })
  const buildings = items.filter((item) => item.kind === "building")
  expect(buildings.length).toBeGreaterThan(0)
  for (const building of buildings) {
    expect(building.src).toContain("shop-building")
  }

  // placeDecor lets a foot come within half a size of the island's right edge,
  // where little room is left beside it. Put one there: no seed has to.
  const edge = await market.first().evaluate((element: HTMLElement) => {
    const image = element.querySelector("img")!
    const placed = Number(image.getAttribute("width"))
    const foot = element.parentElement!.clientWidth - placed / 2
    element.style.left = `${foot}px`
    const box = element.getBoundingClientRect()
    const overlay = element.parentElement!.getBoundingClientRect()
    return {
      placed,
      width: parseFloat(getComputedStyle(image).width),
      height: parseFloat(getComputedStyle(image).height),
      // The box stays centred on its foot.
      drift: box.left + box.width / 2 - overlay.left - foot,
    }
  })
  expect(edge.width).toBeCloseTo(edge.placed, 0)
  expect(edge.height).toBeCloseTo(edge.placed, 0)
  expect(Math.abs(edge.drift)).toBeLessThan(0.5)

  // The files arrive once their zone is on screen.
  await page.locator('[data-zone="market"]').scrollIntoViewIfNeeded()
  await loaded(market.locator("img").first())
})

test.describe("night overlay", () => {
  test.use({ viewport: DESKTOP })

  const overlays = (page: Page) => page.locator("[data-night-overlay]")
  const ready = async (page: Page) => {
    await page.goto("/vi")
    await page.evaluate(() => document.fonts.ready)
    await expect(overlays(page)).not.toHaveCount(0)
  }

  test("night overlay covers the market only", async ({ page }) => {
    await setTheme(page, "day")
    await ready(page)
    // One per zone with art (ART_ZONES), and only the market has art so far.
    await expect(overlays(page)).toHaveCount(1)
    const overlay = overlays(page)
    await expect(overlay).toHaveCSS("background-color", "rgba(0, 0, 0, 0)")
    // Not data-zone: that would be measured and styled as a zone.
    await expect(overlay).not.toHaveAttribute("data-zone", /.*/)

    await page.getByRole("button", { name: vi.theme.toNight }).click()
    await expect(overlay).not.toHaveCSS("background-color", "rgba(0, 0, 0, 0)")
    // Fades at both ends like the paving under it: no hard edge.
    await expect(overlay).toHaveCSS("mask-image", /linear-gradient/)

    const zone = (await page.locator('[data-zone="market"]').boundingBox())!
    await expect
      .poll(async () => {
        const box = (await overlay.boundingBox())!
        return Math.max(
          Math.abs(box.x - zone.x),
          Math.abs(box.y - zone.y),
          Math.abs(box.width - zone.width),
          Math.abs(box.height - zone.height)
        )
      })
      .toBeLessThanOrEqual(1)

    // Painting order is DOM order: road and decor get tinted, the rest not.
    const order = await page.locator(".island-overlay").evaluate((root) =>
      [...root.children].map((child) => {
        if (child.matches("[data-road]")) return "road"
        if (child.matches("[data-decor]")) return "decor"
        if (child.matches("[data-night-overlay]")) return "night"
        if (child.matches("[data-vignette]")) return "vignette"
        if (child.matches("[data-lamp]")) return "lamp"
        if (child.matches("[data-smoke]")) return "smoke"
        if (child.matches("[data-bike]")) return "bike"
        return "unknown"
      })
    )
    const runs = order.filter((kind, index) => kind !== order[index - 1])
    expect(runs).toEqual([
      "road",
      "decor",
      "night",
      "vignette",
      "lamp",
      "smoke",
      "bike",
    ])
  })

  test("night overlay does not tint the market's content", async ({ page }) => {
    await setTheme(page, "night")
    await ready(page)
    // Let the overlay take hits, so elementFromPoint sees the painting order.
    await page.addStyleTag({
      content:
        ".island-overlay, [data-night-overlay] { pointer-events: auto !important }",
    })
    const result = await page
      .locator('[data-zone="market"]')
      .evaluate((zone) => {
        const texts = [...zone.querySelectorAll<HTMLElement>("*")].filter(
          (element) =>
            !element.closest(".sr-only") &&
            [...element.childNodes].some(
              (node) => node.nodeType === 3 && node.textContent!.trim()
            )
        )
        const tinted = [
          ...texts,
          ...zone.querySelectorAll<HTMLElement>(".board-paper, .paper-sheet"),
        ].filter((element) => {
          element.scrollIntoView({ block: "center", behavior: "instant" })
          const box = element.getClientRects()[0]
          if (!box) return false
          const hit = document.elementFromPoint(
            box.left + box.width / 2,
            Math.min(box.top + box.height / 2, window.innerHeight - 1)
          )
          return !zone.contains(hit)
        })
        return {
          checked: texts.length,
          tinted: tinted.map((element) => element.outerHTML.slice(0, 80)),
        }
      })
    expect(result.checked).toBeGreaterThan(5)
    expect(result.tinted).toEqual([])
  })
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
