import { describe, expect, it } from "vitest"

import { alphaIoU, bestOffset } from "./align.mjs"

const SIZE = 40

/** A 10x10 opaque square with its top-left corner at (left, top). */
function square(left, top) {
  const alpha = new Uint8Array(SIZE * SIZE)
  for (let y = top; y < top + 10; y++)
    for (let x = left; x < left + 10; x++) alpha[y * SIZE + x] = 255
  return alpha
}

describe("alphaIoU", () => {
  it("is 1 for identical masks and 0 for disjoint ones", () => {
    expect(alphaIoU(square(5, 5), square(5, 5), 0.5)).toBe(1)
    expect(alphaIoU(square(0, 0), square(20, 20), 0.5)).toBe(0)
  })

  it("only counts alpha above the threshold", () => {
    const faint = square(5, 5).map((value) => (value ? 100 : 0))
    expect(alphaIoU(square(5, 5), faint, 0.5)).toBe(0)
    expect(alphaIoU(square(5, 5), faint, 0.25)).toBe(1)
  })
})

describe("bestOffset", () => {
  it("returns the translation that moves the layer onto the reference", () => {
    const ref = square(18, 13)
    const layer = square(15, 15)
    const offset = bestOffset(ref, layer, SIZE, SIZE, 6)
    expect(offset).toEqual({ dx: 3, dy: -2 })
    expect(alphaIoU(ref, square(15 + offset.dx, 15 + offset.dy), 0.5)).toBe(1)
  })

  it("does not move a layer that already matches", () => {
    expect(bestOffset(square(8, 8), square(8, 8), SIZE, SIZE, 4)).toEqual({
      dx: 0,
      dy: 0,
    })
  })
})
