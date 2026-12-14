import Image from "next/image"

import dayArt from "@/assets/art/market/vignette-a-day.webp"
import lightsArt from "@/assets/art/market/vignette-a-night-lights.webp"
import nightArt from "@/assets/art/market/vignette-a-night.webp"
import type { ZoneName } from "@/lib/route/types"

/** The painted scenery of each zone in ART_ZONES. */
const ART: Partial<Record<ZoneName, Record<string, typeof dayArt>>> = {
  market: { day: dayArt, night: nightArt, lights: lightsArt },
}

/**
 * One painting per theme plus the night's lamp light, swapped by CSS like the
 * Hero. All lazy, so the hidden theme's files are never requested.
 */
export function VignetteArt({ zone }: { zone: ZoneName }) {
  return Object.entries(ART[zone] ?? {}).map(([layer, src]) => (
    <Image
      key={layer}
      src={src}
      alt=""
      fill
      sizes="40vw"
      loading="lazy"
      className={`vignette-${layer}`}
    />
  ))
}
