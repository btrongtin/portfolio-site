import { ART_ZONES } from "@/lib/route/config"

import { BikeSprite } from "./bike-sprite"
import { DECOR_ART } from "./decor-art"
import { IslandOverlay } from "./island-overlay"
import { VignetteArt } from "./vignette-art"

/** The whole page content, as one tall island surrounded by sea. */
export function Island({ children }: { children: React.ReactNode }) {
  return (
    <main id="main" data-island className="island">
      {children}
      <IslandOverlay
        bike={<BikeSprite />}
        decorArt={DECOR_ART}
        art={Object.fromEntries(
          ART_ZONES.map((zone) => [
            zone,
            <VignetteArt key={zone} zone={zone} />,
          ])
        )}
      />
    </main>
  )
}
