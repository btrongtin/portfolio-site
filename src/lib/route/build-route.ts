import { DOOR, ROUTE_CONFIG, START } from "./config"
import type { Layout, Point, Rect, Side } from "./types"

export type RouteCard = { rect: Rect; side: Side }

export type RouteInput = {
  layout: Layout
  /** Island width. */
  width: number
  heroArt: Rect
  /** The road only passes beside it on mobile. */
  heroText: Rect
  /** DOM order; the last one is the contact card, on the right. */
  cards: RouteCard[]
  house: Rect
  /** Where the first screen ends; the bike starts above it. */
  fold?: number
}

export function houseAnchors(house: Rect): { doorX: number; groundY: number } {
  return {
    doorX: house.left + DOOR.xRatio * (house.right - house.left),
    groundY: house.top + DOOR.groundRatio * (house.bottom - house.top),
  }
}

/** The house above ground; below it is the front yard the road may cross. */
export function houseBody(house: Rect): Rect {
  return { ...house, bottom: houseAnchors(house).groundY }
}

export function routeObstacles(input: RouteInput): Rect[] {
  return [
    ...input.cards.map((card) => card.rect),
    input.heroText,
    houseBody(input.house),
  ]
}

/** Waypoints of the road (spec sections 6.2 and 6.3). */
export function buildWaypoints(input: RouteInput): Point[] {
  const { layout, width, heroArt, heroText, cards, house, fold } = input
  const config = ROUTE_CONFIG[layout]
  const { doorX, groundY } = houseAnchors(house)

  /** +1 when the free lane is right of the card. */
  const away = (card: RouteCard) => (card.side === "left" ? 1 : -1)
  const roadX = ({ rect, side }: RouteCard) => {
    if (side === "left") {
      return config.cardGap === null
        ? (rect.right + width) / 2
        : rect.right + config.cardGap
    }
    return config.cardGap === null ? rect.left / 2 : rect.left - config.cardGap
  }

  const points: Point[] = [
    {
      x: config.startXRatio * width,
      y: Math.max(
        heroArt.top + START.minY,
        Math.min(
          heroArt.bottom + config.startDy,
          (fold ?? Infinity) - START.foldMargin
        )
      ),
    },
  ]

  if (layout === "mobile") {
    const x = roadX({ rect: heroText, side: "left" })
    points.push({ x, y: heroText.top }, { x, y: heroText.bottom })
  }

  for (const card of cards.slice(0, -1)) {
    const x = roadX(card)
    const { top, bottom } = card.rect
    points.push(
      { x, y: top },
      { x: x + away(card) * config.zigzag, y: (top + bottom) / 2 },
      { x, y: bottom }
    )
  }

  const last = cards[cards.length - 1]
  points.push(
    { x: roadX(last), y: last.rect.top },
    { x: roadX(last), y: groundY + config.houseApproachDy },
    { x: doorX, y: groundY + config.endDy }
  )
  return points
}
