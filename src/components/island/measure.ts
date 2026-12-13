/*
 * The only place that reads layout for the route. Called by the overlay when
 * the island changes size, never from a scroll handler or animation frame.
 */
import type { RouteInput } from "@/lib/route/build-route"
import type { Rect, Side, ZoneName } from "@/lib/route/types"

export type IslandMeasure = {
  input: RouteInput
  zones: { name: ZoneName; rect: Rect }[]
  roadWidth: number
  height: number
}

/** null while a part the road depends on is missing. */
export function measureIsland(main: HTMLElement): IslandMeasure | null {
  const origin = main.getBoundingClientRect()
  const rectOf = (element: Element): Rect => {
    const box = element.getBoundingClientRect()
    return {
      left: box.left - origin.left,
      top: box.top - origin.top,
      right: box.right - origin.left,
      bottom: box.bottom - origin.top,
    }
  }
  const part = (name: string) => main.querySelector(`[data-route="${name}"]`)

  const heroArt = part("hero-art")
  const heroText = part("hero-text")
  const house = part("house")
  const cards = [...main.querySelectorAll<HTMLElement>('[data-route="card"]')]
  if (!heroArt || !heroText || !house || cards.length === 0) return null

  return {
    input: {
      layout: window.matchMedia("(min-width: 48rem)").matches
        ? "desktop"
        : "mobile",
      width: main.offsetWidth,
      heroArt: rectOf(heroArt),
      heroText: rectOf(heroText),
      cards: cards.map((card) => ({
        rect: rectOf(card),
        side: card.dataset.side as Side,
      })),
      house: rectOf(house),
      // clientHeight ignores a mobile browser's sliding address bar.
      fold:
        document.documentElement.clientHeight - (origin.top + window.scrollY),
    },
    zones: [...main.querySelectorAll<HTMLElement>("[data-zone]")].map(
      (zone) => ({ name: zone.dataset.zone as ZoneName, rect: rectOf(zone) })
    ),
    roadWidth: parseFloat(
      getComputedStyle(main).getPropertyValue("--road-width")
    ),
    height: main.offsetHeight,
  }
}
