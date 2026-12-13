/*
 * Scroll smoothness under a 4x slower CPU, with and without the card blur.
 * Reports numbers only; see docs/performance-a11y.md for the threshold.
 */
import { expect, test } from "@playwright/test"

const VIEWPORTS = [
  { width: 1440, height: 900 },
  { width: 390, height: 844 },
]
const DURATION_MS = 5000

declare global {
  interface Window {
    __frames: number[]
  }
}

for (const viewport of VIEWPORTS) {
  for (const mode of ["blur", "no-blur"]) {
    test(`scroll fps ${viewport.width} ${mode}`, async ({ page }) => {
      await page.setViewportSize(viewport)
      await page.goto("/vi", { waitUntil: "networkidle" })
      await page.evaluate(() => document.fonts.ready)
      await expect(page.locator("[data-bike]")).toHaveAttribute(
        "data-ready",
        "true"
      )
      if (mode === "no-blur") {
        await page.addStyleTag({
          content:
            ".island-card{backdrop-filter:none!important;-webkit-backdrop-filter:none!important}",
        })
      }
      const cdp = await page.context().newCDPSession(page)
      await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 })
      await page.mouse.move(viewport.width / 2, viewport.height / 2)

      const total = await page.evaluate(() => {
        window.__frames = []
        const count = (now: number) => {
          window.__frames.push(now)
          requestAnimationFrame(count)
        }
        requestAnimationFrame(count)
        return document.documentElement.scrollHeight - window.innerHeight
      })

      // Scroll distance follows the clock, so every run takes the same time.
      const start = Date.now()
      let done = 0
      while (done < total) {
        const elapsed = Math.min(Date.now() - start, DURATION_MS)
        const wanted = Math.round((total * elapsed) / DURATION_MS)
        if (wanted > done) {
          await page.mouse.wheel(0, wanted - done)
          done = wanted
        }
        await page.waitForTimeout(8)
      }

      const { frames, reached } = await page.evaluate(() => ({
        frames: window.__frames,
        reached: window.scrollY,
      }))
      const gaps = frames.slice(1).map((now, i) => now - frames[i])
      console.log(
        JSON.stringify({
          viewport: viewport.width,
          mode,
          avgFps: Number(
            ((gaps.length * 1000) / (frames.at(-1)! - frames[0])).toFixed(1)
          ),
          framesOver50ms: gaps.filter((gap) => gap > 50).length,
          scrolled: Number((reached / total).toFixed(2)),
        })
      )
    })
  }
}
