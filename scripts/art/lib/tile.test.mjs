import { describe, expect, it } from "vitest"

import {
  blendWeight,
  cropKeepSize,
  makeSeamless,
  periodicCut,
  seamScore,
} from "./tile.mjs"

/** A square that brightens left to right and top to bottom: it cannot tile. */
function gradient(size) {
  const data = new Uint8Array(size * size * 3)
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      const i = (y * size + x) * 3
      data[i] = x * 3
      data[i + 1] = y * 3
      data[i + 2] = x + y
    }
  return data
}

describe("blendWeight", () => {
  it("is a symmetric ramp strictly between 0 and 1", () => {
    for (const n of [1, 8, 64])
      for (let i = 0; i < n; i++) {
        expect(blendWeight(i, n) + blendWeight(n - 1 - i, n)).toBeCloseTo(1, 9)
        expect(blendWeight(i, n)).toBeGreaterThan(0)
        expect(blendWeight(i, n)).toBeLessThan(1)
      }
  })
})

describe("cropKeepSize", () => {
  it("keeps 85% of each side, rounded down", () => {
    expect(cropKeepSize(1344, 768, 0.85)).toEqual({ width: 1142, height: 652 })
    expect(cropKeepSize(1024, 1024, 0.85)).toEqual({ width: 870, height: 870 })
  })

  it("defaults to 0.85 and does not lose a pixel to float error", () => {
    expect(cropKeepSize(100, 20)).toEqual({ width: 85, height: 17 })
    expect(cropKeepSize(100, 100, 0.29)).toEqual({ width: 29, height: 29 })
  })

  it("can keep a different share of the height, for a bottom-only crop", () => {
    expect(cropKeepSize(864, 1152, 1, 0.85)).toEqual({
      width: 864,
      height: 979,
    })
    expect(cropKeepSize(100, 200, 0.5, 0.25)).toEqual({ width: 50, height: 50 })
  })
})

describe("seamScore", () => {
  it("flags an image whose opposite edges do not match", () => {
    const score = seamScore(gradient(64), 64, 64, 3)
    expect(score.column.ratio).toBeGreaterThan(10)
    expect(score.row.ratio).toBeGreaterThan(10)
  })

  it("scores a flat image as seamless", () => {
    const flat = new Uint8Array(8 * 8 * 3).fill(120)
    const score = seamScore(flat, 8, 8, 3)
    expect(score.column.ratio).toBe(0)
    expect(score.row.ratio).toBe(0)
  })

  it("measures columns and rows separately", () => {
    // Vertical stripes of period 2 over an even width: both directions wrap.
    const stripes = new Uint8Array(8 * 8)
    for (let i = 0; i < stripes.length; i++) stripes[i] = (i % 2) * 100
    const score = seamScore(stripes, 8, 8, 1)
    expect(score.column).toEqual({ seam: 100, inner: 100, ratio: 1 })
    expect(score.row).toEqual({ seam: 0, inner: 0, ratio: 0 })
  })
})

describe("makeSeamless", () => {
  it("makes both directions wrap within the T4 limit of 1.5", () => {
    const source = gradient(64)
    const out = makeSeamless(source, 64, 64, 3, 16)
    const score = seamScore(out, 64, 64, 3)
    expect(score.column.ratio).toBeLessThanOrEqual(1.5)
    expect(score.row.ratio).toBeLessThanOrEqual(1.5)
    expect(source).toEqual(gradient(64))
  })

  it("is the half-shifted image away from the overlap bands", () => {
    const source = gradient(64)
    const out = makeSeamless(source, 64, 64, 3, 8)
    // (0, 0) of the result is (32, 32) of the source.
    expect([...out.slice(0, 3)]).toEqual([96, 96, 64])
  })

  it("leaves a flat image unchanged", () => {
    const flat = new Uint8Array(16 * 16 * 3).fill(90)
    expect(makeSeamless(flat, 16, 16, 3, 4)).toEqual(flat)
  })

  it("rejects an overlap wider than half the tile", () => {
    expect(() => makeSeamless(gradient(16), 16, 16, 3, 9)).toThrow(/overlap/)
  })
})

/**
 * A pattern repeating every 16px both ways, plus `drift` brightness per pixel so
 * that one period is not quite the colour of the next.
 */
function bricks(width, height, drift = 0) {
  const data = new Uint8Array(width * height * 3)
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++)
      data.fill(
        (x % 16) * 4 + (y % 16) * 2 + Math.round((x + y) * drift),
        (y * width + x) * 3,
        (y * width + x) * 3 + 3
      )
  return data
}

/** The plain square, no blending. */
function crop(data, width, left, top, size) {
  const out = new Uint8Array(size * size * 3)
  for (let y = 0; y < size; y++) {
    const from = ((top + y) * width + left) * 3
    out.set(data.subarray(from, from + size * 3), y * size * 3)
  }
  return out
}

describe("periodicCut", () => {
  const cut = { left: 3, top: 5, size: 48, fade: 8 }

  it("returns the square untouched when the pattern repeats exactly", () => {
    const source = bricks(64, 70)
    const out = periodicCut(source, 64, 70, 3, cut)
    expect(out).toEqual(crop(source, 64, 3, 5, 48))
    const score = seamScore(out, 48, 48, 3)
    expect(score.column.ratio).toBeLessThanOrEqual(1.5)
    expect(score.row.ratio).toBeLessThanOrEqual(1.5)
  })

  it("hides a colour drift between periods", () => {
    const source = bricks(64, 70, 1)
    const hard = seamScore(crop(source, 64, 3, 5, 48), 48, 48, 3)
    const score = seamScore(periodicCut(source, 64, 70, 3, cut), 48, 48, 3)
    for (const axis of ["column", "row"])
      expect(score[axis].seam).toBeLessThan(hard[axis].seam / 2)
    expect(source).toEqual(bricks(64, 70, 1))
  })

  it("only changes the left and top fade bands", () => {
    const source = bricks(64, 70, 1)
    const out = periodicCut(source, 64, 70, 3, cut)
    const plain = crop(source, 64, 3, 5, 48)
    for (let y = 8; y < 48; y++)
      expect(out.subarray((y * 48 + 8) * 3, (y + 1) * 48 * 3)).toEqual(
        plain.subarray((y * 48 + 8) * 3, (y + 1) * 48 * 3)
      )
    expect(out).not.toEqual(plain)
  })

  it("cuts without blending when the fade is 0", () => {
    const source = bricks(64, 70, 1)
    expect(periodicCut(source, 64, 70, 3, { ...cut, fade: 0 })).toEqual(
      crop(source, 64, 3, 5, 48)
    )
  })

  it("accepts a cut that ends exactly on the border", () => {
    expect(() => periodicCut(bricks(59, 61), 59, 61, 3, cut)).not.toThrow()
  })

  it("rejects a cut plus fade that leaves the image", () => {
    const source = bricks(64, 70)
    for (const bad of [{ left: 9 }, { top: 15 }, { size: 54 }, { left: -1 }])
      expect(() => periodicCut(source, 64, 70, 3, { ...cut, ...bad })).toThrow(
        /inside/
      )
  })

  it("rejects a fade wider than the cut", () => {
    expect(() =>
      periodicCut(bricks(64, 70), 64, 70, 3, { ...cut, size: 4 })
    ).toThrow(/fade/)
  })
})
