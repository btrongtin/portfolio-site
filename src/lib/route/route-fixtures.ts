/* Card layouts used by the route unit tests; not imported by the app. */
import type { RouteCard, RouteInput } from "./build-route"

const left = (top: number, bottom: number, l: number, r: number) =>
  ({ rect: { left: l, top, right: r, bottom }, side: "left" }) as RouteCard
const right = (top: number, bottom: number, l: number, r: number) =>
  ({ rect: { left: l, top, right: r, bottom }, side: "right" }) as RouteCard

export const DESKTOP: RouteInput = {
  layout: "desktop",
  width: 1200,
  heroArt: { left: 504, top: 0, right: 1200, bottom: 620 },
  heroText: { left: 60, top: 120, right: 580, bottom: 520 },
  cards: [
    left(780, 1240, 36, 700),
    right(1400, 2300, 500, 1164),
    left(2460, 3300, 36, 700),
    right(3460, 4300, 500, 1164),
    left(4460, 4800, 36, 700),
    right(4960, 5240, 500, 1164),
  ],
  house: { left: 60, top: 4980, right: 396, bottom: 5242 },
}

export const MOBILE: RouteInput = {
  layout: "mobile",
  width: 370,
  heroArt: { left: 0, top: 0, right: 370, bottom: 220 },
  heroText: { left: 18, top: 300, right: 314, bottom: 820 },
  cards: [
    left(940, 1500, 8, 314),
    right(1620, 2900, 56, 362),
    left(3020, 4300, 8, 314),
    right(4420, 5700, 56, 362),
    left(5820, 6200, 8, 314),
    right(6320, 6700, 56, 362),
  ],
  house: { left: 64, top: 6748, right: 296, bottom: 6929 },
}
