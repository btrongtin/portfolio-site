import type { Point, Sample } from "./types"

type Cubic = [Point, Point, Point, Point]

/*
 * Each pair of waypoints is joined by a cubic Bezier with vertical tangents,
 * so y never decreases along the road and a height identifies one point.
 */
function segments(points: Point[]): Cubic[] {
  return points.slice(1).map((b, i) => {
    const a = points[i]
    const h = (b.y - a.y) / 2
    return [a, { x: a.x, y: a.y + h }, { x: b.x, y: b.y - h }, b]
  })
}

function cubicAt([a, c1, c2, b]: Cubic, t: number): Point {
  const u = 1 - t
  const wa = u * u * u
  const w1 = 3 * u * u * t
  const w2 = 3 * u * t * t
  const wb = t * t * t
  return {
    x: wa * a.x + w1 * c1.x + w2 * c2.x + wb * b.x,
    y: wa * a.y + w1 * c1.y + w2 * c2.y + wb * b.y,
  }
}

export function toSvgPath(points: Point[]): string {
  if (points.length === 0) return ""
  const curves = segments(points).map(
    ([, c1, c2, b]) => `C${c1.x},${c1.y} ${c2.x},${c2.y} ${b.x},${b.y}`
  )
  return [`M${points[0].x},${points[0].y}`, ...curves].join(" ")
}

/** Points every `step` px of road, plus the exact end point. */
export function samplePath(points: Point[], step: number): Sample[] {
  if (points.length === 0) return []
  const samples: Sample[] = [{ x: points[0].x, y: points[0].y, s: 0 }]
  let previous = points[0]
  let travelled = 0
  let next = step

  for (const curve of segments(points)) {
    const [a, , , b] = curve
    const n = Math.max(16, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y)))
    for (let i = 1; i <= n; i++) {
      const point = cubicAt(curve, i / n)
      const length = Math.hypot(point.x - previous.x, point.y - previous.y)
      while (length > 0 && travelled + length >= next) {
        const t = (next - travelled) / length
        samples.push({
          x: previous.x + (point.x - previous.x) * t,
          y: previous.y + (point.y - previous.y) * t,
          s: next,
        })
        next += step
      }
      travelled += length
      previous = point
    }
  }

  const end = points[points.length - 1]
  const last = samples[samples.length - 1]
  if (travelled - last.s > 1e-6) {
    samples.push({ x: end.x, y: end.y, s: travelled })
  } else if (samples.length > 1) {
    samples[samples.length - 1] = { x: end.x, y: end.y, s: last.s }
  }
  return samples
}

export function pointAtArc(samples: Sample[], s: number): Point {
  let low = 0
  let high = samples.length - 1
  const clamped = Math.min(Math.max(s, samples[0].s), samples[high].s)
  while (high - low > 1) {
    const mid = (low + high) >> 1
    if (samples[mid].s <= clamped) low = mid
    else high = mid
  }
  const a = samples[low]
  const b = samples[high]
  const t = b.s > a.s ? (clamped - a.s) / (b.s - a.s) : 0
  return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t }
}

/** Vector from `window` px behind `s` to `window` px ahead of it. */
export function tangentAtArc(
  samples: Sample[],
  s: number,
  window: number
): Point {
  const from = pointAtArc(samples, s - window)
  const to = pointAtArc(samples, s + window)
  return { x: to.x - from.x, y: to.y - from.y }
}
