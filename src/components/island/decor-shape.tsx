import Image from "next/image"

import { ART_ZONES } from "@/lib/route/config"
import type { DecorKind } from "@/lib/route/placement"
import type { ZoneName } from "@/lib/route/types"

import type { DECOR_ART } from "./decor-art"

export type DecorArt = typeof DECOR_ART

/**
 * A tree or little house filling a size x size box: painted with its ground
 * shadow in the zones that have art, a placeholder elsewhere. The box keeps
 * .decor-shape either way, for the sway and the shake.
 */
export function DecorShape({
  kind,
  zone,
  variant,
  art,
  size,
  sway,
  delay,
}: {
  kind: DecorKind
  zone: ZoneName
  variant: 0 | 1
  art: DecorArt
  size: number
  sway: boolean
  delay: number
}) {
  const className = `decor-shape block ${sway ? "decor-sway" : ""}`
  const style = sway ? { animationDelay: `${delay}s` } : undefined

  if (ART_ZONES.includes(zone)) {
    return (
      <>
        {/* Outside .decor-shape, so it stays still under a swaying tree. */}
        <span className="decor-ground" />
        <span className={`${className} decor-painted`} style={style}>
          <Image
            src={art[kind][variant]}
            alt=""
            width={size}
            height={size}
            unoptimized
          />
        </span>
      </>
    )
  }

  return (
    <svg
      viewBox="0 0 40 40"
      width={size}
      height={size}
      focusable="false"
      className={className}
      style={style}
    >
      {kind === "tree" ? (
        <>
          <rect
            x="17"
            y="24"
            width="6"
            height="16"
            className="fill-decor-building"
          />
          <circle cx="20" cy="17" r="15" className="fill-decor-tree" />
        </>
      ) : (
        <>
          <rect
            x="6"
            y="18"
            width="28"
            height="22"
            className="fill-decor-building"
          />
          <path d="M2 20 20 4l18 16Z" className="fill-primary" />
          <rect
            x="15"
            y="26"
            width="10"
            height="8"
            className="fill-window-light"
          />
        </>
      )}
    </svg>
  )
}
