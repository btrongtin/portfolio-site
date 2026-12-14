import Image, { getImageProps } from "next/image"

import dayArt from "@/assets/art/hero/hero-day.webp"
import lightsArt from "@/assets/art/hero/hero-night-lights.webp"
import nightArt from "@/assets/art/hero/hero-night.webp"

/*
 * The frame is taller than the painting's ratio on wide screens, so the file is
 * drawn wider than the frame: `sizes` follows the drawn width, not 58vw.
 */
const SIZES = "(min-width: 48rem) 72rem, 100vw"
/* The lights are a soft glow, so half the pixels are enough. */
const LIGHT_SIZES = "(min-width: 48rem) 36rem, 50vw"

/**
 * Attributes for <html>: the theme script preloads the right painting from
 * them. Built with the same props as the images, so both pick the same file.
 */
export function heroPreloadData() {
  const srcSet = (src: typeof dayArt) =>
    getImageProps({ src, alt: "", fill: true, sizes: SIZES }).props.srcSet
  return {
    "data-hero-day": srcSet(dayArt),
    "data-hero-night": srcSet(nightArt),
    "data-hero-sizes": SIZES,
  }
}

/**
 * The painted seaside city; the bike parks on the open paving in it. CSS shows
 * one theme's images, and the hidden lazy ones are never requested.
 */
export function HeroArt() {
  return (
    <div data-route="hero-art" aria-hidden="true" className="hero-art">
      <Image
        src={dayArt}
        alt=""
        fill
        sizes={SIZES}
        loading="lazy"
        fetchPriority="high"
        className="hero-art-day"
      />
      <Image
        src={nightArt}
        alt=""
        fill
        sizes={SIZES}
        loading="lazy"
        fetchPriority="high"
        className="hero-art-night"
      />
      <Image
        src={lightsArt}
        alt=""
        fill
        sizes={LIGHT_SIZES}
        loading="lazy"
        className="hero-art-lights"
      />
    </div>
  )
}
