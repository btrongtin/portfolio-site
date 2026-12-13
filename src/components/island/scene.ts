/* Turns one measurement of the island into everything the overlay draws. */
import { buildWaypoints, routeObstacles } from "@/lib/route/build-route"
import { DECOR, LAMPS, SAMPLE_STEP, ZONE_TREE_RATIO } from "@/lib/route/config"
import { samplePath, toSvgPath } from "@/lib/route/path"
import {
  mulberry32,
  placeDecor,
  placeLamps,
  vignetteSlots,
  type DecorItem,
} from "@/lib/route/placement"
import type { Layout, Point, Rect, Sample } from "@/lib/route/types"

import type { IslandMeasure } from "./measure"

export type Scene = {
  layout: Layout
  width: number
  height: number
  roadWidth: number
  d: string
  lamps: Point[]
  /** delay (s) puts every tree at its own point of the sway. */
  decor: (DecorItem & { delay: number })[]
  vignettes: Rect[]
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
  const vignettes = vignetteSlots(input, samples, roadWidth)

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
  const decor = zones.flatMap(({ name, rect }, index) => {
    const seed = index + 1
    const random = mulberry32(seed)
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
    }).map((item) => ({ ...item, delay: -random() * 4 }))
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
    },
  }
}
