import { describe, expect, it } from "vitest"

import { footFrame, opaqueBounds } from "./frame.mjs"

/** A 20x10 alpha mask with the given [x, y, alpha] pixels. */
function mask(...pixels) {
  const alpha = new Uint8Array(20 * 10)
  for (const [x, y, value] of pixels) alpha[y * 20 + x] = value
  return alpha
}

describe("opaqueBounds", () => {
  it("is the tightest box around the pixels above the threshold", () => {
    const alpha = mask([3, 2, 255], [11, 7, 200], [6, 4, 255])
    expect(opaqueBounds(alpha, 20, 10, 8)).toEqual({
      left: 3,
      top: 2,
      width: 9,
      height: 6,
    })
  })

  it("ignores the faint noise a mask leaves behind", () => {
    const alpha = mask([5, 5, 255], [19, 9, 8])
    expect(opaqueBounds(alpha, 20, 10, 8)).toEqual({
      left: 5,
      top: 5,
      width: 1,
      height: 1,
    })
  })

  it("throws when nothing is opaque", () => {
    expect(() => opaqueBounds(mask(), 20, 10, 8)).toThrow("transparent")
  })
})

describe("footFrame", () => {
  it("fills the height of a tall object and centres it", () => {
    expect(footFrame({ width: 600, height: 800 }, 160)).toEqual({
      width: 120,
      height: 160,
      left: 20,
      right: 20,
      top: 0,
    })
  })

  it("puts a wide object on the bottom edge", () => {
    expect(footFrame({ width: 800, height: 600 }, 128)).toEqual({
      width: 128,
      height: 96,
      left: 0,
      right: 0,
      top: 32,
    })
  })

  it("keeps the frame exactly square when the margin is odd", () => {
    const frame = footFrame({ width: 663, height: 677 }, 128)
    expect(frame.height).toBe(128)
    expect(frame.width).toBe(125)
    expect(frame.left + frame.width + frame.right).toBe(128)
  })
})
