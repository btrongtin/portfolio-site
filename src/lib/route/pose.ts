import { BIKE } from "./config"
import { pointAtArc, tangentAtArc } from "./path"
import type { Facing, Sample } from "./types"

export type Pose = { x: number; y: number; facing: Facing; tiltDeg: number }

/**
 * Side view: the sprite mirrors to face the way it moves and leans with the
 * slope. `motion` is +1 towards the end of the road, -1 back to its start.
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
  const slope = (Math.atan2(dy, dx * facing) * 180) / Math.PI
  const tiltDeg = Math.min(
    Math.max(slope, -BIKE.maxTiltDeg),
    BIKE.maxTiltDeg
  )
  return { x, y, facing, tiltDeg }
}
