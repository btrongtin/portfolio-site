import { expect, test } from "vitest"

import { samplePath } from "./path"
import { bikePose, facingAt } from "./pose"
import type { Sample } from "./types"

/** Straight road from the origin, one sample every 10px. */
const line = (dx: number, dy: number): Sample[] =>
  Array.from({ length: 11 }, (_, i) => ({
    x: dx * i * 10,
    y: dy * i * 10,
    s: i * 10,
  }))

test("on a level stretch the bike faces the way it travels", () => {
  const road = line(1, 0)
  const forward = bikePose(road, 50, 1, 1)
  expect(forward).toMatchObject({ x: 50, y: 0, facing: 1 })
  expect(forward.tiltDeg).toBeCloseTo(0, 5)
  expect(bikePose(road, 50, -1, 1).facing).toBe(-1)
})

test("a road heading left flips the facing", () => {
  expect(bikePose(line(-1, 0), 50, 1, 1).facing).toBe(-1)
  expect(bikePose(line(-1, 0), 50, -1, -1).facing).toBe(1)
})

test("a vertical stretch keeps the facing and rides level", () => {
  const road = line(0, 1)
  for (const [motion, previous] of [
    [1, 1],
    [1, -1],
    [-1, 1],
  ] as const) {
    const pose = bikePose(road, 50, motion, previous)
    expect(pose.facing).toBe(previous)
    expect(pose.tiltDeg).toBeCloseTo(0, 5)
  }
})

test("tilt stays within 30 degrees on any slope", () => {
  for (const [dx, dy] of [
    [1, 0.2],
    [1, 3],
    [-1, 0.2],
    [-0.05, 1],
  ]) {
    for (const motion of [1, -1] as const) {
      const { tiltDeg } = bikePose(line(dx, dy), 50, motion, 1)
      expect(Math.abs(tiltDeg)).toBeLessThanOrEqual(30)
    }
  }
  // The lean fades with the horizontal share of the road.
  expect(bikePose(line(1, 0.2), 50, 1, 1).tiltDeg).toBeCloseTo(11.09, 1)
  expect(bikePose(line(-1, 0.2), 50, 1, 1).tiltDeg).toBeCloseTo(11.09, 1)
  expect(bikePose(line(1, 1), 50, 1, 1).tiltDeg).toBeCloseTo(21.21, 1)
  expect(bikePose(line(1, 1), 50, -1, 1).tiltDeg).toBeCloseTo(-21.21, 1)
  expect(Math.abs(bikePose(line(0.1, 1), 50, 1, 1).tiltDeg)).toBeLessThan(5)
})

// Down, across to the left, then down again: both ends are vertical.
const bend = samplePath(
  [
    { x: 300, y: 0 },
    { x: 100, y: 200 },
    { x: 100, y: 500 },
  ],
  3
)
const end = bend.at(-1)!.s

test("after a jump the facing comes from the road already travelled", () => {
  expect(facingAt(bend, end, 1)).toBe(-1)
  expect(facingAt(bend, 0, -1)).toBe(1)
})

test("with nothing travelled yet the bike faces right", () => {
  expect(facingAt(bend, 0, 1)).toBe(1)
})
