/** All coordinates are CSS px in the island's own box, origin top-left. */
export type Point = { x: number; y: number }
export type Rect = { left: number; top: number; right: number; bottom: number }
export type Side = "left" | "right"
export type Layout = "desktop" | "mobile"
/** s: distance travelled along the road from its start. */
export type Sample = { x: number; y: number; s: number }
export type Facing = 1 | -1
export type ZoneName =
  "beach" | "park" | "market" | "fun" | "city" | "build" | "home"
