import { expect, test } from "vitest"

import { pointAtArc, samplePath, tangentAtArc, toSvgPath } from "./path"

const pts = [
  { x: 100, y: 0 },
  { x: 300, y: 200 },
  { x: 300, y: 500 },
  { x: 50, y: 620 },
]

test("toSvgPath: M then one C per segment with vertical tangents", () => {
  expect(toSvgPath(pts)).toBe(
    "M100,0 C100,100 300,100 300,200 C300,350 300,350 300,500 C300,560 50,560 50,620"
  )
})

test("samplePath: endpoints, monotonic y and s, uniform step", () => {
  const s = samplePath(pts, 3)
  expect(s[0]).toMatchObject({ x: 100, y: 0, s: 0 })
  expect(s.at(-1)!.x).toBeCloseTo(50, 5)
  expect(s.at(-1)!.y).toBeCloseTo(620, 5)
  for (let i = 1; i < s.length; i++) {
    expect(s[i].y).toBeGreaterThanOrEqual(s[i - 1].y)
    expect(s[i].s).toBeGreaterThan(s[i - 1].s)
    if (i < s.length - 1) {
      expect(Math.hypot(s[i].x - s[i - 1].x, s[i].y - s[i - 1].y)).toBeCloseTo(
        3,
        0
      )
    }
  }
})

test("pointAtArc clamps and interpolates; tangentAtArc points along travel", () => {
  const s = samplePath(pts, 3)
  expect(pointAtArc(s, -10)).toEqual({ x: 100, y: 0 })
  expect(pointAtArc(s, 1e9).y).toBeCloseTo(620, 5)
  const mid = (s[1].s + s[2].s) / 2
  expect(pointAtArc(s, mid).y).toBeCloseTo((s[1].y + s[2].y) / 2, 5)
  const t = tangentAtArc(s, s.at(-1)!.s - 5, 12)
  expect(t.x).toBeLessThan(0) // the last segment heads left
})
