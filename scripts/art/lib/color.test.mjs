import { describe, expect, it } from "vitest"

import { deltaEOk, meanRgb, srgbToOklab } from "./color.mjs"

describe("srgbToOklab", () => {
  it("maps white to lightness 1 and black to the origin", () => {
    expect(srgbToOklab([255, 255, 255])[0]).toBeCloseTo(1, 3)
    expect(srgbToOklab([0, 0, 0])).toEqual(
      [0, 0, 0].map(() => expect.closeTo(0, 4))
    )
  })

  it("matches the known value of pure red", () => {
    const red = srgbToOklab([255, 0, 0])
    expect(red[0]).toBeCloseTo(0.628, 3)
    expect(red[1]).toBeCloseTo(0.2249, 3)
    expect(red[2]).toBeCloseTo(0.1258, 3)
  })
})

describe("deltaEOk", () => {
  it("is the Euclidean distance in OKLab", () => {
    expect(deltaEOk([1, 0, 0], [0, 0, 0])).toBeCloseTo(1, 6)
    expect(deltaEOk([0.5, 0.3, 0], [0.5, 0, 0.4])).toBeCloseTo(0.5, 6)
  })
})

describe("meanRgb", () => {
  // 10x10: a red 1px frame around a blue middle.
  const framed = new Uint8Array(10 * 10 * 3)
  for (let y = 0; y < 10; y++)
    for (let x = 0; x < 10; x++) {
      const frame = x === 0 || y === 0 || x === 9 || y === 9
      framed.set(frame ? [255, 0, 0] : [0, 0, 255], (y * 10 + x) * 3)
    }

  it("averages the whole image by default", () => {
    expect(meanRgb(framed, 10, 10, 3)).toEqual([
      expect.closeTo(255 * 0.36, 6),
      0,
      expect.closeTo(255 * 0.64, 6),
    ])
  })

  it("averages only the outer band when an edge fraction is given", () => {
    expect(meanRgb(framed, 10, 10, 3, 0.1)).toEqual([255, 0, 0])
  })

  it("ignores transparent pixels", () => {
    const rgba = new Uint8Array([10, 20, 30, 255, 200, 200, 200, 0])
    expect(meanRgb(rgba, 2, 1, 4)).toEqual([10, 20, 30])
  })
})
