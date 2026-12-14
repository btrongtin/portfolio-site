/*
 * Review screenshots for the art trial (spec section 9.4). Run by hand:
 *
 *   SHOTS_DIR=local/art/shots PERF_PORT=3100 \
 *     npx playwright test -c playwright.perf.config.ts art-shots
 *
 * The bike comparison needs local/art/work/bike/full.png (docs/assets.md).
 */
import { execFileSync } from "node:child_process"
import { mkdirSync } from "node:fs"
import path from "node:path"

import { expect, test, type Page } from "@playwright/test"
import sharp from "sharp"

import bikeArt from "../../src/assets/art/bike/bike.json" with { type: "json" }
import { frameWindow } from "../../scripts/art/lib/bike.mjs"
import { opaqueBounds } from "../../scripts/art/lib/frame.mjs"

const SHOTS = process.env.SHOTS_DIR
const out = (name: string) => path.resolve(SHOTS!, name)

test.skip(!SHOTS, "set SHOTS_DIR to take the review screenshots")
test.beforeAll(() => {
  if (SHOTS) mkdirSync(SHOTS, { recursive: true })
})

const LAYOUTS = [
  { width: 1440, height: 900, scale: 1 },
  // A phone's screen, or the shot would be too small to judge.
  { width: 390, height: 844, scale: 2 },
]

/** Waits until every image on screen has arrived and the bike has stopped. */
async function settle(page: Page) {
  await expect(page.locator("[data-bike]")).toHaveAttribute(
    "data-ready",
    "true"
  )
  await expect(page.locator("[data-bike]")).toHaveAttribute(
    "data-moving",
    "false"
  )
  await page.waitForFunction(() =>
    [...document.images].every((image) => {
      const box = image.getBoundingClientRect()
      const onScreen = box.bottom > 0 && box.top < innerHeight && box.width > 0
      return !onScreen || (image.complete && image.naturalWidth > 0)
    })
  )
  await page.waitForLoadState("networkidle")
  await page.waitForTimeout(600)
}

for (const theme of ["day", "night"]) {
  for (const { width, height, scale } of LAYOUTS) {
    test(`page ${width} ${theme}`, async ({ browser, baseURL }) => {
      const context = await browser.newContext({
        baseURL,
        viewport: { width, height },
        deviceScaleFactor: scale,
      })
      // The theme follows the clock unless one is stored.
      await context.addInitScript(
        (value) => localStorage.setItem("theme", value),
        theme
      )
      const page = await context.newPage()
      await page.goto("/vi", { waitUntil: "networkidle" })
      await page.evaluate(() => document.fonts.ready)
      expect(
        await page.evaluate(() =>
          document.documentElement.classList.contains("dark")
        )
      ).toBe(theme === "night")
      const name = (part: string) => out(`${width}-${theme}-${part}.png`)

      await settle(page)
      await page.screenshot({ path: name("hero") })

      const market = page.locator('[data-zone="market"]')
      const board = market.locator("[data-board]")
      await board.evaluate((element) =>
        element.scrollIntoView({ block: "start", behavior: "instant" })
      )
      // Room for the floating header and a strip of the paving above.
      await page.evaluate(() => scrollBy({ top: -140, behavior: "instant" }))
      await settle(page)
      await page.screenshot({ path: name("market") })

      // Whole zone and whole board: without the header floating over them.
      const bare = await page.addStyleTag({
        content: ".site-header{visibility:hidden!important}",
      })
      // A clip of the full page: an element screenshot of a zone shorter than
      // the window left a strip of bare background along its bottom.
      const zone = await market.evaluate((element) => {
        const box = element.getBoundingClientRect()
        return {
          x: box.x,
          y: box.y + scrollY,
          width: box.width,
          height: Math.floor(box.height),
        }
      })
      await page.screenshot({
        path: name("market-full"),
        fullPage: true,
        clip: zone,
      })
      await board.screenshot({ path: name("board") })
      await bare.evaluate((element) => (element as HTMLElement).remove())

      await board.locator(".paper-sheet").first().click()
      await expect(page.getByRole("dialog")).toBeVisible()
      await settle(page)
      await page.screenshot({ path: name("dialog") })
      await context.close()
    })
  }
}

test("texture and day/night overlays", () => {
  const art = (...args: string[]) =>
    execFileSync("node", ["scripts/art/art.mjs", ...args], {
      stdio: "inherit",
    })
  art(
    "check-seam",
    "public/art/textures/market-tiles.webp",
    out("tiles-3x3.png")
  )
  art(
    "overlay",
    "src/assets/art/hero/hero-day.webp",
    "src/assets/art/hero/hero-night.webp",
    out("hero-overlay.png")
  )
  art(
    "overlay",
    "src/assets/art/market/vignette-a-day.webp",
    "src/assets/art/market/vignette-a-night.webp",
    out("market-vignette-overlay.png")
  )
})

/** The layers and the reference bike in the same frame, four times its size. */
test("bike composite beside bike-full", async () => {
  const ZOOM = 4
  const { frame, ground, layers } = bikeArt
  const full = "local/art/work/bike/full.png"
  const { data, info } = await sharp(full)
    .ensureAlpha()
    .extractChannel("alpha")
    .raw()
    .toBuffer({ resolveWithObject: true })
  const box = opaqueBounds(data, info.width, info.height, 127)
  const window = frameWindow(box, frame, ground)
  const size = { width: frame.width * ZOOM, height: frame.height * ZOOM }
  const clear = { r: 0, g: 0, b: 0, alpha: 0 }

  const stacked = await sharp({
    create: { ...frame, channels: 4, background: clear },
  })
    .composite(
      layers.map(({ file, x, y }) => ({
        input: path.join("src/assets/art/bike", file),
        left: x,
        top: y,
      }))
    )
    .png()
    .toBuffer()
  const composite = await sharp(stacked).resize(size).png().toBuffer()

  // The window can reach past the reference's edges, so pad first.
  const pad = Math.max(window.width, window.height)
  const padded = await sharp(full)
    .ensureAlpha()
    .extend({ top: pad, bottom: pad, left: pad, right: pad, background: clear })
    .png()
    .toBuffer()
  const reference = await sharp(padded)
    .extract({ ...window, left: window.left + pad, top: window.top + pad })
    .resize(size)
    .png()
    .toBuffer()

  await sharp({
    create: {
      width: size.width * 2 + 32,
      height: size.height,
      channels: 3,
      background: { r: 190, g: 190, b: 190 },
    },
  })
    .composite([
      { input: composite, left: 0, top: 0 },
      { input: reference, left: size.width + 32, top: 0 },
    ])
    .png()
    .toFile(out("bike-composite-vs-full.png"))
})
