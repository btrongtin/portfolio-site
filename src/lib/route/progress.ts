import { BIKE } from "./config"
import type { Sample } from "./types"

export function scrollProgress(
  scrollY: number,
  scrollHeight: number,
  innerHeight: number
): number {
  const range = scrollHeight - innerHeight
  if (range <= 0) return 0
  return Math.min(Math.max(scrollY / range, 0), 1)
}

/*
 * Progress picks a height between the two ends of the road; the answer is the
 * road distance at that height, so the bike stays on screen while scrolling.
 */
export function arcAtProgress(samples: Sample[], p: number): number {
  const first = samples[0]
  const end = samples[samples.length - 1]
  if (p <= 0) return first.s
  if (p >= 1) return end.s
  const target = first.y + p * (end.y - first.y)

  let low = 0
  let high = samples.length - 1
  while (high - low > 1) {
    const mid = (low + high) >> 1
    if (samples[mid].y < target) low = mid
    else high = mid
  }
  const a = samples[low]
  const b = samples[high]
  const t = b.y > a.y ? (target - a.y) / (b.y - a.y) : 0
  return a.s + (b.s - a.s) * t
}

/** Frame-rate independent exponential easing towards the target. */
export function smoothArc(
  current: number,
  target: number,
  dtMs: number,
  tauMs: number
): number {
  const next = current + (target - current) * (1 - Math.exp(-dtMs / tauMs))
  return Math.abs(target - next) < BIKE.snapPx ? target : next
}
