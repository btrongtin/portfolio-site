import { houseBody, type RouteInput } from "./build-route"
import { LAMPS, VIGNETTE } from "./config"
import { distanceToRect, expandRect, rectsIntersect } from "./geometry"
import { pointAtArc, tangentAtArc } from "./path"
import type { Point, Rect, Sample, ZoneName } from "./types"

/** Small seeded generator, so decor keeps its place between loads. */
export function mulberry32(seed: number): () => number {
  let state = seed >>> 0
  return () => {
    state = (state + 0x6d2b79f5) >>> 0
    let t = state
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export type LampOptions = {
  first: number
  every: number
  /** From the road centre. */
  offset: number
  /** Road length left bare at the end. */
  tailStop: number
}

export function placeLamps(
  samples: Sample[],
  { first, every, offset, tailStop }: LampOptions,
  obstacles: Rect[]
): Point[] {
  const length = samples[samples.length - 1].s
  const blocked = obstacles.map((rect) => expandRect(rect, LAMPS.clearance))
  const lamps: Point[] = []
  for (let i = 0; first + i * every <= length - tailStop; i++) {
    const s = first + i * every
    const at = pointAtArc(samples, s)
    const tangent = tangentAtArc(samples, s, 6)
    const scale =
      ((i % 2 === 0 ? 1 : -1) * offset) / Math.hypot(tangent.x, tangent.y)
    const lamp = { x: at.x - tangent.y * scale, y: at.y + tangent.x * scale }
    if (blocked.every((rect) => distanceToRect(lamp, rect) > 0)) {
      lamps.push(lamp)
    }
  }
  return lamps
}

export type DecorKind = "tree" | "building"
/** (x, y) is the bottom centre. */
export type DecorItem = { x: number; y: number; size: number; kind: DecorKind }

export function decorBox({ x, y, size }: DecorItem): Rect {
  return { left: x - size / 2, top: y - size, right: x + size / 2, bottom: y }
}

/** Samples are sorted by y, so only a short stretch of road needs checking. */
function nearRoad(
  samples: Sample[],
  centre: Point,
  clearance: number
): boolean {
  let low = 0
  let high = samples.length
  while (low < high) {
    const mid = (low + high) >> 1
    if (samples[mid].y < centre.y - clearance) low = mid + 1
    else high = mid
  }
  for (let i = low; i < samples.length; i++) {
    const { x, y } = samples[i]
    if (y > centre.y + clearance) break
    if (Math.hypot(x - centre.x, y - centre.y) < clearance) return true
  }
  return false
}

export function placeDecor(opts: {
  bounds: Rect
  obstacles: Rect[]
  samples: Sample[]
  roadWidth: number
  areaPerItem: number
  maxItems: number
  treeRatio: number
  sizes: { tree: [number, number]; building: [number, number] }
  margin: number
  seed: number
}): DecorItem[] {
  const { bounds, samples, roadWidth, treeRatio, sizes } = opts
  const width = bounds.right - bounds.left
  const height = bounds.bottom - bounds.top
  const target = Math.min(
    opts.maxItems,
    Math.round((width * height) / opts.areaPerItem)
  )
  const blocked = opts.obstacles.map((rect) => expandRect(rect, opts.margin))
  const random = mulberry32(opts.seed)
  const items: DecorItem[] = []

  for (let tries = 0; items.length < target && tries < target * 25; tries++) {
    const x = bounds.left + 14 + random() * (width - 28)
    const y = bounds.top + 30 + random() * (height - 40)
    const kind: DecorKind = random() < treeRatio ? "tree" : "building"
    const [min, max] = sizes[kind]
    const item = { x, y, size: min + random() * (max - min), kind }

    const box = decorBox(item)
    const inside =
      box.left >= bounds.left &&
      box.top >= bounds.top &&
      box.right <= bounds.right &&
      box.bottom <= bounds.bottom
    if (!inside || blocked.some((rect) => rectsIntersect(box, rect))) continue
    const centre = { x, y: y - item.size / 2 }
    if (nearRoad(samples, centre, roadWidth / 2 + 0.55 * item.size + 6)) {
      continue
    }
    items.push(item)
  }
  return items
}

/** The zone holding `y`: its top edge counts, its bottom edge does not. */
export function zoneOf(
  y: number,
  zones: { name: ZoneName; rect: Rect }[]
): ZoneName | null {
  const zone = zones.find(({ rect }) => rect.top <= y && y < rect.bottom)
  return zone?.name ?? null
}

/*
 * The empty area on the far side of the road beside each card, where the
 * scenery art goes later (spec section 8.3). Desktop only.
 */
export function vignetteSlots(
  input: RouteInput,
  samples: Sample[],
  roadWidth: number
): Rect[] {
  if (input.layout !== "desktop") return []
  const reach = roadWidth / 2 + VIGNETTE.gap
  const house = houseBody(input.house)

  return input.cards.flatMap(({ rect, side }) => {
    const xs = samples
      .filter((sample) => sample.y >= rect.top && sample.y <= rect.bottom)
      .map((sample) => sample.x)
    if (xs.length === 0) return []
    const slot = {
      top: rect.top,
      bottom: rect.bottom,
      left: side === "left" ? Math.max(...xs) + reach : VIGNETTE.edge,
      right:
        side === "left" ? input.width - VIGNETTE.edge : Math.min(...xs) - reach,
    }
    const fits = slot.right - slot.left >= VIGNETTE.minWidth
    return fits && !rectsIntersect(slot, house) ? [slot] : []
  })
}
