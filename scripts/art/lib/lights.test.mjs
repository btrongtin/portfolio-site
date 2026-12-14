import { describe, expect, it } from "vitest"

import { lightAlpha } from "./lights.mjs"

describe("lightAlpha", () => {
  it("keeps bright warm light", () => {
    expect(lightAlpha([255, 214, 120])).toBeGreaterThan(0.8)
  })

  it("drops the night sky, cold white stars and dark wood", () => {
    expect(lightAlpha([30, 40, 90])).toBe(0)
    expect(lightAlpha([235, 240, 255])).toBe(0)
    expect(lightAlpha([120, 100, 70])).toBe(0)
  })

  it("lets the lightness threshold be tuned", () => {
    expect(lightAlpha([255, 214, 120], 0.99)).toBe(0)
    expect(lightAlpha([120, 100, 70], 0.4)).toBeGreaterThan(0)
  })
})
