import { describe, expect, test } from "vitest"

import {
  buildWaypoints,
  houseAnchors,
  routeObstacles,
  type RouteInput,
} from "./build-route"
import { distanceToRect } from "./geometry"
import { samplePath } from "./path"
import { DESKTOP, MOBILE } from "./route-fixtures"

test("houseAnchors uses DOOR ratios", () => {
  expect(
    houseAnchors({ left: 100, top: 200, right: 500, bottom: 700 })
  ).toEqual({ doorX: 100 + 0.52 * 400, groundY: 200 + 0.936 * 500 })
})

const cases: [string, RouteInput, number][] = [
  ["desktop", DESKTOP, 36],
  ["mobile", MOBILE, 24],
]

describe.each(cases)("%s", (_name, input, roadWidth) => {
  test("waypoints have strictly increasing y", () => {
    const points = buildWaypoints(input)
    for (let i = 1; i < points.length; i++) {
      expect(points[i].y).toBeGreaterThan(points[i - 1].y)
    }
  })

  test("road keeps clear of every obstacle", () => {
    const samples = samplePath(buildWaypoints(input), 3)
    const min = roadWidth / 2 + 4 - 0.5
    for (const rect of routeObstacles(input)) {
      const closest = Math.min(
        ...samples.map((sample) => distanceToRect(sample, rect))
      )
      expect(closest).toBeGreaterThanOrEqual(min)
    }
  })
})

test("desktop start/end follow spec §6.2", () => {
  const points = buildWaypoints(DESKTOP)
  const { doorX, groundY } = houseAnchors(DESKTOP.house)
  expect(points[0]).toEqual({ x: 0.58 * 1200, y: 620 - 80 })
  expect(points.at(-1)).toEqual({ x: doorX, y: groundY + 96 })
  expect(points.at(-2)).toEqual({ x: 500 - 48, y: groundY + 26 })
})

test("mobile start/end follow spec §6.3", () => {
  const points = buildWaypoints(MOBILE)
  const { doorX, groundY } = houseAnchors(MOBILE.house)
  const roadX = (314 + 370) / 2
  expect(points[0]).toEqual({ x: 0.62 * 370, y: 220 - 30 })
  expect(points[1]).toEqual({ x: roadX, y: 300 })
  expect(points[2]).toEqual({ x: roadX, y: 820 })
  expect(points.at(-1)).toEqual({ x: doorX, y: groundY + 72 })
  expect(points.at(-2)).toEqual({ x: 56 / 2, y: groundY + 18 })
})

test("zigzag moves away from the card", () => {
  const points = buildWaypoints(DESKTOP)
  const [journey, geocomply] = DESKTOP.cards
  const mid = (rect: typeof journey.rect) => (rect.top + rect.bottom) / 2
  const at = (y: number) => points.find((point) => point.y === y)!
  expect(at(mid(journey.rect)).x).toBe(journey.rect.right + 48 + 24)
  expect(at(mid(geocomply.rect)).x).toBe(geocomply.rect.left - 48 - 24)
})

describe("start on a short screen", () => {
  const startY = (input: RouteInput) => buildWaypoints(input)[0].y

  test("moves up to stay above the fold", () => {
    expect(startY({ ...DESKTOP, fold: 280 })).toBe(280 - 24)
    expect(startY({ ...DESKTOP, fold: 900 })).toBe(620 - 80)
  })

  test("never climbs out of the hero", () => {
    expect(startY({ ...DESKTOP, fold: 10 })).toBe(64)
  })

  test.each(cases)("%s road still keeps clear", (_name, input, roadWidth) => {
    const short = { ...input, fold: 120 }
    const points = buildWaypoints(short)
    for (let i = 1; i < points.length; i++) {
      expect(points[i].y).toBeGreaterThan(points[i - 1].y)
    }
    const samples = samplePath(points, 3)
    for (const rect of routeObstacles(short)) {
      const closest = Math.min(
        ...samples.map((sample) => distanceToRect(sample, rect))
      )
      expect(closest).toBeGreaterThanOrEqual(roadWidth / 2 + 4 - 0.5)
    }
  })
})
