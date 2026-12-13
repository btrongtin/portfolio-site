import { expect, test } from "vitest"

import { distanceToRect, expandRect, rectsIntersect } from "./geometry"

test("distanceToRect is 0 inside and euclidean outside", () => {
  const r = { left: 0, top: 0, right: 10, bottom: 10 }
  expect(distanceToRect({ x: 5, y: 5 }, r)).toBe(0)
  expect(distanceToRect({ x: 13, y: 14 }, r)).toBe(5)
})

test("rectsIntersect / expandRect", () => {
  const a = { left: 0, top: 0, right: 10, bottom: 10 }
  const b = { left: 11, top: 0, right: 20, bottom: 10 }
  expect(rectsIntersect(a, b)).toBe(false)
  expect(rectsIntersect(expandRect(a, 2), b)).toBe(true)
})
