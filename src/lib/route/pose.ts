import { BIKE } from "./config"
import { pointAtArc, tangentAtArc } from "./path"
import type { Facing, Sample } from "./types"

export type Pose = { x: number; y: number; facing: Facing; tiltDeg: number }

/**
 * Side view: the sprite mirrors to face the way it moves and leans with the
 * slope. The lean fades as the road turns vertical: a side view cannot show
 * riding straight down, and most of the road beside the cards does.
 * `motion` is +1 towards the end of the road, -1 back to its start.
 */
export function bikePose(
  samples: Sample[],
  s: number,
  motion: Facing,
  prevFacing: Facing
): Pose {
  const { x, y } = pointAtArc(samples, s)
  const tangent = tangentAtArc(samples, s, BIKE.tangentWindow)
  const dx = tangent.x * motion
  const dy = tangent.y * motion
  const facing: Facing =
    Math.abs(dx) > BIKE.facingThreshold ? (dx > 0 ? 1 : -1) : prevFacing
  const slope = (Math.atan2(dy, Math.abs(dx)) * 180) / Math.PI
  const lean = Math.min(Math.max(slope, -BIKE.maxTiltDeg), BIKE.maxTiltDeg)
  const tiltDeg = lean * (Math.abs(dx) / (Math.hypot(dx, dy) || 1))
  return { x, y, facing, tiltDeg }
}

/**
 * Facing for a bike that jumped to `s` instead of riding there: that of the
 * nearest stretch behind it (against `motion`) that leans left or right.
 */
export function facingAt(samples: Sample[], s: number, motion: Facing): Facing {
  const total = samples[samples.length - 1].s
  for (let at = s; at >= 0 && at <= total; at -= motion * BIKE.tangentWindow) {
    const dx = tangentAtArc(samples, at, BIKE.tangentWindow).x * motion
    if (Math.abs(dx) > BIKE.facingThreshold) return dx > 0 ? 1 : -1
  }
  return 1
}
