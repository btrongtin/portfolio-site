import Image, { type StaticImageData } from "next/image"

import body from "@/assets/art/bike/body.webp"
import hair from "@/assets/art/bike/hair.webp"
import manifest from "@/assets/art/bike/bike.json"
import rider from "@/assets/art/bike/rider.webp"
import wheelFront from "@/assets/art/bike/wheel-front.webp"
import wheelRear from "@/assets/art/bike/wheel-rear.webp"

const ART: Record<string, StaticImageData> = {
  "wheel-rear": wheelRear,
  "wheel-front": wheelFront,
  body,
  rider,
  hair,
}

/** The ride loop is written for a sprite 72px wide. */
const WIDTH = 72
const SCALE = WIDTH / manifest.frame.width

/**
 * Chibi Tín on the red Z2, side view facing right: the layers of
 * scripts/art (`art.mjs build`), bottom first, placed as bike.json says.
 */
export function BikeSprite() {
  return (
    <div
      className="bike-frame relative"
      style={{ width: WIDTH, height: manifest.frame.height * SCALE }}
    >
      {manifest.layers.map(({ id, x, y, width, height }) => (
        <Image
          key={id}
          src={ART[id]}
          alt=""
          // The files are tiny: send them as they are.
          unoptimized
          // On the first screen; low priority keeps them behind the Hero.
          loading="eager"
          fetchPriority="low"
          className="absolute max-w-none"
          style={{
            left: x * SCALE,
            top: y * SCALE,
            width: width * SCALE,
            height: height * SCALE,
          }}
        />
      ))}
    </div>
  )
}
