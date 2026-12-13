import type { Point, Rect } from "./types"

export function expandRect(r: Rect, by: number): Rect {
  return {
    left: r.left - by,
    top: r.top - by,
    right: r.right + by,
    bottom: r.bottom + by,
  }
}

export function rectsIntersect(a: Rect, b: Rect): boolean {
  return (
    a.left < b.right &&
    b.left < a.right &&
    a.top < b.bottom &&
    b.top < a.bottom
  )
}

/** 0 when the point is inside the rectangle. */
export function distanceToRect(p: Point, r: Rect): number {
  return Math.hypot(
    Math.max(r.left - p.x, 0, p.x - r.right),
    Math.max(r.top - p.y, 0, p.y - r.bottom)
  )
}
