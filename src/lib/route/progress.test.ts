import { expect, test } from "vitest"

import { pointAtArc, samplePath } from "./path"
import { arcAtProgress, scrollProgress, smoothArc } from "./progress"

test("scrollProgress maps the scroll range to 0..1 and clamps", () => {
  expect(scrollProgress(0, 3000, 1000)).toBe(0)
  expect(scrollProgress(2000, 3000, 1000)).toBe(1)
  expect(scrollProgress(1000, 3000, 1000)).toBe(0.5)
  expect(scrollProgress(-50, 3000, 1000)).toBe(0)
  expect(scrollProgress(9999, 3000, 1000)).toBe(1)
  expect(scrollProgress(0, 800, 1000)).toBe(0)
})

test("arcAtProgress follows height along the road", () => {
  const samples = samplePath(
    [
      { x: 100, y: 0 },
      { x: 300, y: 200 },
      { x: 300, y: 500 },
      { x: 50, y: 620 },
    ],
    3
  )
  expect(arcAtProgress(samples, 0)).toBe(0)
  expect(arcAtProgress(samples, 1)).toBe(samples.at(-1)!.s)
  let previous = 0
  for (let i = 0; i <= 20; i++) {
    const s = arcAtProgress(samples, i / 20)
    expect(s).toBeGreaterThanOrEqual(previous)
    previous = s
  }
  const half = pointAtArc(samples, arcAtProgress(samples, 0.5))
  expect(Math.abs(half.y - 310)).toBeLessThanOrEqual(1)
})

test("smoothArc eases exponentially, never overshoots and snaps", () => {
  expect(smoothArc(0, 100, 0, 90)).toBe(0)
  expect(smoothArc(0, 100, 90, 90)).toBeCloseTo(100 * (1 - Math.exp(-1)), 2)
  let s = 0
  for (let i = 0; i < 30; i++) {
    s = smoothArc(s, 100, 16, 90)
    expect(s).toBeLessThanOrEqual(100)
  }
  expect(smoothArc(99.7, 100, 16, 90)).toBe(100)
})
