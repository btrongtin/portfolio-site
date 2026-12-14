import { expect, test } from "vitest"

import { buildWaypoints, houseBody } from "./build-route"
import { distanceToRect, expandRect, rectsIntersect } from "./geometry"
import { samplePath } from "./path"
import {
  decorBox,
  mulberry32,
  placeDecor,
  placeLamps,
  vignetteSlots,
  zoneOf,
} from "./placement"
import { DESKTOP, MOBILE } from "./route-fixtures"

test("mulberry32 is repeatable and stays in [0, 1)", () => {
  const first = Array.from({ length: 5 }, mulberry32(7))
  const random = mulberry32(7)
  const second = Array.from({ length: 5 }, () => random())
  expect(second).toEqual(first)
  expect(new Set(first).size).toBe(5)
  for (const value of first) {
    expect(value).toBeGreaterThanOrEqual(0)
    expect(value).toBeLessThan(1)
  }
})

const straight = samplePath(
  [
    { x: 200, y: 0 },
    { x: 200, y: 1000 },
  ],
  3
)
const lampOptions = { first: 160, every: 300, offset: 28, tailStop: 120 }

test("lamps are evenly spaced and alternate sides", () => {
  const lamps = placeLamps(straight, lampOptions, [])
  expect(lamps.map((lamp) => Math.round(lamp.y))).toEqual([160, 460, 760])
  for (const lamp of lamps) expect(Math.abs(lamp.x - 200)).toBeCloseTo(28, 5)
  const sides = lamps.map((lamp) => Math.sign(lamp.x - 200))
  expect(sides[1]).toBe(-sides[0])
  expect(sides[2]).toBe(sides[0])
})

test("a lamp inside an obstacle is skipped", () => {
  const second = placeLamps(straight, lampOptions, [])[1]
  const obstacle = {
    left: second.x - 5,
    top: second.y - 5,
    right: second.x + 5,
    bottom: second.y + 5,
  }
  expect(placeLamps(straight, lampOptions, [obstacle])).toHaveLength(2)
})

const bounds = { left: 0, top: 0, right: 1000, bottom: 800 }
const obstacle = { left: 300, top: 200, right: 700, bottom: 600 }
const road = samplePath(
  [
    { x: 150, y: 0 },
    { x: 150, y: 800 },
  ],
  3
)
const decorOptions = {
  bounds,
  obstacles: [obstacle],
  samples: road,
  roadWidth: 36,
  areaPerItem: 26000,
  maxItems: 46,
  treeRatio: 0.5,
  sizes: {
    tree: [28, 42] as [number, number],
    building: [46, 58] as [number, number],
  },
  margin: 6,
  seed: 1,
}

test("decor is seeded and respects bounds, content, road and density", () => {
  const items = placeDecor(decorOptions)
  expect(placeDecor(decorOptions)).toEqual(items)
  expect(placeDecor({ ...decorOptions, seed: 2 })).not.toEqual(items)
  expect(items.length).toBeGreaterThan(10)
  expect(items.length).toBeLessThanOrEqual(Math.round((1000 * 800) / 26000))
  expect(new Set(items.map((item) => item.kind))).toEqual(
    new Set(["tree", "building"])
  )
  for (const item of items) {
    const box = decorBox(item)
    expect(box.left).toBeGreaterThanOrEqual(bounds.left)
    expect(box.top).toBeGreaterThanOrEqual(bounds.top)
    expect(box.right).toBeLessThanOrEqual(bounds.right)
    expect(box.bottom).toBeLessThanOrEqual(bounds.bottom)
    expect(rectsIntersect(box, expandRect(obstacle, 6))).toBe(false)
    const centre = { x: item.x, y: item.y - item.size / 2 }
    const closest = Math.min(
      ...road.map((p) => Math.hypot(p.x - centre.x, p.y - centre.y))
    )
    expect(closest).toBeGreaterThanOrEqual(18 + 0.55 * item.size + 6)
  }
  expect(placeDecor({ ...decorOptions, maxItems: 5 })).toHaveLength(5)
})

test("vignette slots sit outside the road, clear of cards and house", () => {
  const samples = samplePath(buildWaypoints(DESKTOP), 3)
  const slots = vignetteSlots(DESKTOP, samples, 36)
  expect(slots.length).toBeGreaterThan(0)
  for (const slot of slots) {
    expect(slot.right - slot.left).toBeGreaterThanOrEqual(220)
    for (const card of DESKTOP.cards) {
      expect(rectsIntersect(slot, card.rect)).toBe(false)
    }
    expect(rectsIntersect(slot, houseBody(DESKTOP.house))).toBe(false)
    for (const sample of samples) {
      if (sample.y < slot.top || sample.y > slot.bottom) continue
      expect(distanceToRect(sample, slot)).toBeGreaterThanOrEqual(18)
    }
  }
})

test("vignette slots: none on mobile, narrow ones dropped", () => {
  expect(
    vignetteSlots(MOBILE, samplePath(buildWaypoints(MOBILE), 3), 24)
  ).toEqual([])

  const narrow = { ...DESKTOP, width: 1000 }
  const all = vignetteSlots(DESKTOP, samplePath(buildWaypoints(DESKTOP), 3), 36)
  const kept = vignetteSlots(narrow, samplePath(buildWaypoints(narrow), 3), 36)
  expect(kept.length).toBeLessThan(all.length)
  for (const slot of kept) {
    expect(slot.right - slot.left).toBeGreaterThanOrEqual(220)
  }
})

const zones = [
  { name: "park", rect: { left: 0, top: 100, right: 900, bottom: 600 } },
  { name: "market", rect: { left: 0, top: 600, right: 900, bottom: 1400 } },
] as const

test("zoneOf names the zone that holds y", () => {
  expect(zoneOf(900, [...zones])).toBe("market")
})

test("zoneOf: a zone owns its top edge, not its bottom edge", () => {
  expect(zoneOf(600, [...zones])).toBe("market")
  expect(zoneOf(599.5, [...zones])).toBe("park")
  expect(zoneOf(100, [...zones])).toBe("park")
})

test("zoneOf is null outside every zone", () => {
  expect(zoneOf(99, [...zones])).toBeNull()
  expect(zoneOf(1400, [...zones])).toBeNull()
  expect(zoneOf(0, [])).toBeNull()
})
