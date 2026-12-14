import { describe, expect, it } from "vitest"

import { frameWindow, patchMark, wheelPlacement } from "./bike.mjs"

/** A wheel-like RGBA square: the colour only depends on the distance to the hub. */
function rings(size) {
  const centre = (size - 1) / 2
  const data = new Uint8Array(size * size * 4)
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      const radius = Math.round(Math.hypot(x - centre, y - centre))
      data.set([radius * 5, 255 - radius * 5, radius, 255], (y * size + x) * 4)
    }
  return data
}

const at = (data, size, x, y) =>
  Array.from(data.subarray((y * size + x) * 4, (y * size + x) * 4 + 4))

/** Paints a diamond over the pixels, the way the watermark sits on the tyre. */
function stamp(data, size, { x: cx, y: cy, radius }) {
  const marked = data.slice()
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++)
      if (Math.abs(x - cx) + Math.abs(y - cy) <= radius)
        marked.set([250, 250, 250, 255], (y * size + x) * 4)
  return marked
}

describe("patchMark", () => {
  const size = 41
  const hub = { x: 20, y: 20 }
  const clean = rings(size)

  it("restores a mark from the same radius at another angle", () => {
    const marked = stamp(clean, size, { x: 33, y: 20, radius: 4 })
    const patched = patchMark(marked, size, size, {
      hub,
      mark: { x: 33, y: 20, radius: 5 },
      degrees: 90,
    })
    // A quarter turn about an integer hub lands on pixels exactly.
    expect(patched).toEqual(clean)
  })

  it("leaves the pixels inside minRadius and outside the mark alone", () => {
    const marked = stamp(clean, size, { x: 33, y: 20, radius: 4 })
    const patched = patchMark(marked, size, size, {
      hub,
      mark: { x: 33, y: 20, radius: 5 },
      minRadius: 12,
      degrees: 90,
    })
    // Radius 9 is spoke country, where rotating would not match.
    expect(at(patched, size, 29, 20)).toEqual(at(marked, size, 29, 20))
    expect(at(patched, size, 33, 20)).toEqual(at(clean, size, 33, 20))
    expect(at(patched, size, 5, 5)).toEqual(at(marked, size, 5, 5))
  })

  it("blends over the feather at the edge of the mark", () => {
    const marked = stamp(clean, size, { x: 33, y: 20, radius: 10 })
    const patched = patchMark(marked, size, size, {
      hub,
      mark: { x: 33, y: 20, radius: 4 },
      degrees: 180,
      feather: 2,
    })
    // One pixel inside the edge: half patched, half mark.
    const [red] = at(patched, size, 36, 20)
    const source = at(marked, size, 4, 20)[0]
    expect(red).toBe(Math.round((250 + source) / 2))
  })

  it("does not change its input", () => {
    const marked = stamp(clean, size, { x: 33, y: 20, radius: 4 })
    const before = marked.slice()
    patchMark(marked, size, size, {
      hub,
      mark: { x: 33, y: 20, radius: 5 },
      degrees: 90,
    })
    expect(marked).toEqual(before)
  })
})

describe("wheelPlacement", () => {
  it("puts the source hub on the target hub at the target radius", () => {
    const placed = wheelPlacement(
      { x: 100, y: 50, radius: 20 },
      { x: 40, y: 40, radius: 10 },
      4
    )
    expect(placed.box).toEqual({ left: 76, top: 26, width: 48, height: 48 })
    expect(placed).toMatchObject({ left: 28, top: 28, width: 24, height: 24 })
  })
})

describe("frameWindow", () => {
  const frame = { width: 288, height: 248 }

  it("spans the frame's width and stands the object on the ground line", () => {
    const box = { left: 100, top: 60, width: 900, height: 700 }
    // Scale 0.32: the object's foot is at 240 and 8 units stay below it.
    expect(frameWindow(box, frame, 240)).toEqual({
      left: 100,
      top: 10,
      width: 900,
      height: 775,
    })
  })

  it("centres a tall object, limited by the height above the ground", () => {
    const box = { left: 300, top: 40, width: 500, height: 800 }
    expect(frameWindow(box, frame, 240)).toEqual({
      left: 70,
      top: 40,
      width: 960,
      height: 827,
    })
  })
})
