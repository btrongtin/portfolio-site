import { expect, test, type Page } from "@playwright/test"
import sharp from "sharp"

/*
 * The Hero text sits on the edge of a painting, where neither axe nor a sum
 * over the colour tokens can see what is behind it (criterion T7). So measure
 * it: hide the text, screenshot, and compare every pixel under each line with
 * that line's colour.
 */
const MINIMUM = 4.5

type Run = {
  text: string
  color: number[]
  rects: { x: number; y: number; width: number; height: number }[]
}

/** Every line of visible text in the Hero, in page coordinates. */
const textRuns = (page: Page) =>
  page.locator("#hero").evaluate((hero): Run[] => {
    const canvas = document.createElement("canvas")
    const context = canvas.getContext("2d", { willReadFrequently: true })!
    // The computed colour is oklch or lab: paint it to read it as sRGB.
    const rgb = (color: string) => {
      context.clearRect(0, 0, 1, 1)
      context.fillStyle = color
      context.fillRect(0, 0, 1, 1)
      return [...context.getImageData(0, 0, 1, 1).data]
    }
    const runs: Run[] = []
    const walker = document.createTreeWalker(hero, NodeFilter.SHOW_TEXT)
    while (walker.nextNode()) {
      const node = walker.currentNode
      const parent = node.parentElement!
      if (!node.textContent!.trim() || parent.closest(".sr-only")) continue
      const range = document.createRange()
      range.selectNodeContents(node)
      runs.push({
        text: node.textContent!.trim().slice(0, 30),
        color: rgb(getComputedStyle(parent).color),
        rects: [...range.getClientRects()].map((box) => ({
          x: box.x + scrollX,
          y: box.y + scrollY,
          width: box.width,
          height: box.height,
        })),
      })
    }
    return runs
  })

const luminance = (rgb: number[]) => {
  const [r, g, b] = rgb.map((value) => {
    const c = value / 255
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

/** The lowest contrast of each line against the pixels behind it. */
async function measure(page: Page) {
  const runs = await textRuns(page)
  await page.addStyleTag({
    content:
      "#hero, #hero * { color: transparent !important; transition: none !important }",
  })
  const rects = runs.flatMap((run) => run.rects)
  const x = Math.floor(Math.min(...rects.map((box) => box.x)))
  const y = Math.floor(Math.min(...rects.map((box) => box.y)))
  const clip = {
    x,
    y,
    width: Math.ceil(Math.max(...rects.map((box) => box.x + box.width))) - x,
    height: Math.ceil(Math.max(...rects.map((box) => box.y + box.height))) - y,
  }
  const shot = await page.screenshot({ fullPage: true, clip })
  const { data, info } = await sharp(shot)
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true })

  return runs.map((run) => {
    const alpha = run.color[3] / 255
    let ratio = 21
    for (const box of run.rects) {
      const endX = Math.min(info.width, Math.ceil(box.x + box.width - x))
      const endY = Math.min(info.height, Math.ceil(box.y + box.height - y))
      for (let row = Math.floor(box.y - y); row < endY; row++) {
        for (let column = Math.floor(box.x - x); column < endX; column++) {
          const at = (row * info.width + column) * 3
          const behind = [data[at], data[at + 1], data[at + 2]]
          const ink = behind.map(
            (value, i) => run.color[i] * alpha + value * (1 - alpha)
          )
          const [low, high] = [luminance(behind), luminance(ink)].sort(
            (a, b) => a - b
          )
          ratio = Math.min(ratio, (high + 0.05) / (low + 0.05))
        }
      }
    }
    return { text: run.text, ratio: Math.floor(ratio * 100) / 100 }
  })
}

// Still trees and smoke, so the same pixels are measured every time.
test.use({ contextOptions: { reducedMotion: "reduce" } })

// The sizes of criterion T7 on desktop, then two short windows.
for (const [width, height] of [
  [768, 900],
  [1024, 900],
  [1440, 900],
  [1920, 900],
  [2560, 1440],
  [844, 390],
  [1024, 500],
]) {
  for (const theme of ["day", "night"]) {
    for (const locale of ["vi", "en"]) {
      test(`hero text is readable over the art (${width}x${height} ${theme} ${locale})`, async ({
        page,
      }) => {
        await page.setViewportSize({ width, height })
        await page.addInitScript(
          (value) => localStorage.setItem("theme", value),
          theme
        )
        await page.goto(`/${locale}`)
        await page.evaluate(() => document.fonts.ready)
        await expect(page.locator("[data-bike]")).toHaveAttribute(
          "data-ready",
          "true"
        )
        // The painting (and the night's lamp light) must have arrived.
        await page.waitForFunction(() =>
          [...document.querySelectorAll<HTMLImageElement>(".hero-art img")]
            .filter((image) => getComputedStyle(image).display !== "none")
            .every((image) => image.complete && image.naturalWidth > 0)
        )
        await page.evaluate(() =>
          Promise.all(
            [...document.querySelectorAll<HTMLImageElement>(".hero-art img")]
              .filter((image) => image.complete && image.naturalWidth > 0)
              .map((image) => image.decode())
          )
        )

        const lines = await measure(page)
        // Greeting, name, role, summary and four links.
        expect(lines.length).toBeGreaterThanOrEqual(8)
        expect(lines.filter((line) => line.ratio < MINIMUM)).toEqual([])
      })
    }
  }
}
