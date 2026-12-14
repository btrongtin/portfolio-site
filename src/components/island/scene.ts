/* Turns one measurement of the island into everything the overlay draws. */
import { buildWaypoints, routeObstacles } from "@/lib/route/build-route"
import {
  ART_ZONES,
  DECOR,
  LAMPS,
  SAMPLE_STEP,
  SWAY_EVERY,
  ZONE_TREE_RATIO,
} from "@/lib/route/config"
import { samplePath, toSvgPath } from "@/lib/route/path"
import {
  mulberry32,
  placeDecor,
  placeLamps,
  vignetteSlots,
  zoneOf,
  type DecorItem,
} from "@/lib/route/placement"
import type { Layout, Point, Rect, Sample, ZoneName } from "@/lib/route/types"

import type { IslandMeasure } from "./measure"

export type Scene = {
  layout: Layout
  width: number
  height: number
  roadWidth: number
  d: string
  lamps: Point[]
  /**
   * delay (s) puts every swaying tree at its own point of the sway; zone and
   * variant pick the painting, the trees of a zone taking turns.
   */
  decor: (DecorItem & {
    zone: ZoneName
    variant: 0 | 1
    sway: boolean
    delay: number
  })[]
  /** zone = the one the slot starts in; it picks the painting. */
  vignettes: (Rect & { zone: ZoneName | null })[]
  /** The zones that have art, for the night overlay. */
  artZones: IslandMeasure["zones"]
}

export function buildScene({
  input,
  zones,
  roadWidth,
  height,
}: IslandMeasure): { scene: Scene; samples: Sample[] } {
  const { layout } = input
  const waypoints = buildWaypoints(input)
  const samples = samplePath(waypoints, SAMPLE_STEP)
  const vignettes = vignetteSlots(input, samples, roadWidth).map((slot) => ({
    ...slot,
    zone: zoneOf(slot.top, zones),
  }))

  const lamps = placeLamps(
    samples,
    {
      first: LAMPS.first,
      every: LAMPS.every[layout],
      offset: roadWidth / 2 + LAMPS.sideGap,
      tailStop: LAMPS.tailStop,
    },
    [...routeObstacles(input), input.house]
  )

  const solid = [
    ...input.cards.map((card) => card.rect),
    input.heroText,
    input.heroArt,
    input.house,
    ...vignettes,
  ]
  let trees = 0
  const decor = zones.flatMap(({ name, rect }, index) => {
    const seed = index + 1
    const random = mulberry32(seed)
    let zoneTrees = 0
    return placeDecor({
      bounds: rect,
      obstacles: solid,
      samples,
      roadWidth,
      areaPerItem: DECOR.areaPerItem[layout],
      maxItems: DECOR.maxPerZone,
      treeRatio: ZONE_TREE_RATIO[name],
      sizes: DECOR.sizes[layout],
      margin: DECOR.margin,
      seed,
    }).map((item) => ({
      ...item,
      zone: name,
      variant:
        item.kind === "tree" && zoneTrees++ % 2 === 1
          ? (1 as const)
          : (0 as const),
      sway: item.kind === "tree" && trees++ % SWAY_EVERY === 0,
      delay: -random() * 4,
    }))
  })

  return {
    samples,
    scene: {
      layout,
      width: input.width,
      height,
      roadWidth,
      d: toSvgPath(waypoints),
      lamps,
      decor,
      vignettes,
      artZones: zones.filter(({ name }) => ART_ZONES.includes(name)),
    },
  }
}
