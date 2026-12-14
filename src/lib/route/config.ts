/* Route geometry constants (phase 2 spec, sections 6.6, 7 and 8). */
import type { Layout, ZoneName } from "./types"

export type RouteConfig = {
  /** Card edge to road centre; null = centre of the free lane. */
  cardGap: number | null
  zigzag: number
  startXRatio: number
  /** From the bottom of the hero art. */
  startDy: number
  /** From the house's ground line. */
  houseApproachDy: number
  endDy: number
}

export const ROUTE_CONFIG: Record<Layout, RouteConfig> = {
  desktop: {
    cardGap: 48,
    zigzag: 24,
    startXRatio: 0.58,
    startDy: -80,
    houseApproachDy: 26,
    endDy: 96,
  },
  mobile: {
    cardGap: null,
    zigzag: 0,
    startXRatio: 0.62,
    startDy: -30,
    houseApproachDy: 18,
    endDy: 72,
  },
}

/*
 * On short screens the start moves up so the parked bike shows: this far
 * above the fold, but never closer than minY to the top of the hero.
 */
export const START = { foldMargin: 24, minY: 64 }

export const SAMPLE_STEP = 3
/** Extra px beyond half the road width that content must stay clear of. */
export const ROAD_CLEARANCE = 4
export const DOOR = { xRatio: 0.52, groundRatio: 0.936 }

export const BIKE = {
  tauMs: 90,
  snapPx: 0.5,
  tangentWindow: 12,
  facingThreshold: 1.5,
  maxTiltDeg: 30,
  anchorY: 0.85,
  scale: { desktop: 1, mobile: 0.62 },
}

export const SMOKE = {
  minSpeed: 40,
  intervalMs: 70,
  pool: 12,
  durationMs: 800,
  back: 30,
  up: 12,
}

export const LAMPS = {
  first: 160,
  every: { desktop: 300, mobile: 260 },
  sideGap: 10,
  tailStop: 120,
  clearance: 4,
}

export const DECOR: {
  areaPerItem: Record<Layout, number>
  maxPerZone: number
  margin: number
  sizes: Record<Layout, { tree: [number, number]; building: [number, number] }>
} = {
  areaPerItem: { desktop: 26000, mobile: 15000 },
  maxPerZone: 46,
  margin: 6,
  sizes: {
    desktop: { tree: [28, 42], building: [46, 58] },
    mobile: { tree: [20, 34], building: [30, 42] },
  },
}

export const ZONE_TREE_RATIO: Record<ZoneName, number> = {
  beach: 0.7,
  park: 0.85,
  market: 0.35,
  fun: 0.5,
  city: 0.25,
  build: 0.5,
  home: 0.7,
}

/* One tree in this many sways; more costs desktop frames. All of them shake. */
export const SWAY_EVERY = 8

export const SHAKE = {
  radius: 85,
  yBand: 90,
  durationMs: 600,
  checkEveryMs: 100,
}

export const VIGNETTE = { gap: 24, edge: 24, minWidth: 220 }

/* Zones with painted scenery; the others keep the placeholders. */
export const ART_ZONES: readonly ZoneName[] = ["market"]
