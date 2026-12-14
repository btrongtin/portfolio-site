"use client"

import { useEffect, useRef, useState } from "react"

import { SMOKE } from "@/lib/route/config"
import type { ZoneName } from "@/lib/route/types"

import { DecorShape, type DecorArt } from "./decor-shape"
import { measureIsland } from "./measure"
import { createRide } from "./ride"
import { buildScene, type Scene } from "./scene"

type ZoneArt = Partial<Record<ZoneName, React.ReactNode>>

/**
 * Everything drawn from the real card positions: the road, lamps, decor,
 * scenery slots and the bike. Purely decorative, rendered after hydration,
 * out of flow.
 * `art` holds the paintings and `bike` the rider's sprite, rendered on the
 * server so that their import data stays out of the client bundle; `decorArt` is URLs only, for the same reason.
 */
export function IslandOverlay({
  art,
  decorArt,
  bike: bikeArt,
}: {
  art: ZoneArt
  decorArt: DecorArt
  bike: React.ReactNode
}) {
  const root = useRef<HTMLDivElement>(null)
  const bike = useRef<HTMLDivElement>(null)
  const sprite = useRef<HTMLDivElement>(null)
  const smoke = useRef<HTMLDivElement>(null)
  const ride = useRef<ReturnType<typeof createRide> | null>(null)
  const [scene, setScene] = useState<Scene | null>(null)

  useEffect(() => {
    const main = root.current?.closest<HTMLElement>("[data-island]")
    if (!main || !bike.current || !sprite.current || !smoke.current) return

    const current = createRide(bike.current, sprite.current, [
      ...smoke.current.querySelectorAll("span"),
    ])
    ride.current = current

    let frame = 0
    let disposed = false
    const rebuild = () => {
      frame = 0
      const measure = measureIsland(main)
      if (!measure) return
      const next = buildScene(measure)
      setScene(next.scene)
      current.setRoad(next.samples, next.scene.layout)
    }
    /** Several triggers within one frame cost a single rebuild. */
    const schedule = () => {
      if (disposed) return
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(rebuild)
    }

    // Observing reports the current size once, which draws the first road.
    const observer = new ResizeObserver(schedule)
    observer.observe(main)
    document.fonts.ready.then(schedule)
    // The start sits above the fold, which can move without the island
    // changing size. clientHeight ignores a mobile address bar sliding.
    let fold = document.documentElement.clientHeight
    const onResize = () => {
      if (document.documentElement.clientHeight === fold) return
      fold = document.documentElement.clientHeight
      schedule()
    }
    window.addEventListener("resize", onResize, { passive: true })

    return () => {
      disposed = true
      observer.disconnect()
      window.removeEventListener("resize", onResize)
      cancelAnimationFrame(frame)
      current.destroy()
      ride.current = null
    }
  }, [])

  // The trees to shake are known once a scene is in the DOM.
  useEffect(() => {
    if (!scene) return
    const shapes = root.current?.querySelectorAll(
      '[data-decor="tree"] .decor-shape'
    )
    const trees = scene.decor.filter((item) => item.kind === "tree")
    ride.current?.setTrees(
      trees.flatMap(({ x, y }, index) => {
        const element = shapes?.[index]
        return element ? [{ x, y, element }] : []
      })
    )
  }, [scene])

  return (
    <div ref={root} className="island-overlay" aria-hidden="true">
      {scene && <SceneLayers scene={scene} art={art} decorArt={decorArt} />}
      <div ref={smoke} data-smoke>
        {Array.from({ length: SMOKE.pool }, (_, index) => (
          <span key={index} className="puff" />
        ))}
      </div>
      <div
        ref={bike}
        data-bike
        data-facing="1"
        data-moving="false"
        aria-hidden="true"
        className="bike"
      >
        <div ref={sprite} className="bike-sprite">
          {bikeArt}
        </div>
      </div>
    </div>
  )
}

function SceneLayers({
  scene,
  art,
  decorArt,
}: {
  scene: Scene
  art: ZoneArt
  decorArt: DecorArt
}) {
  const { width, height, roadWidth, layout, d } = scene

  // Later siblings paint on top: the night tint covers only what precedes it.
  return (
    <>
      <svg
        data-road
        aria-hidden="true"
        focusable="false"
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        className="absolute top-0 left-0"
        fill="none"
        strokeLinecap="round"
      >
        <path
          data-road-edge
          d={d}
          strokeWidth={roadWidth + 10}
          className="stroke-road-edge"
        />
        <path
          data-road-surface
          d={d}
          strokeWidth={roadWidth}
          className="stroke-road-surface"
        />
        <path
          data-road-line
          d={d}
          strokeWidth={layout === "desktop" ? 3 : 2}
          strokeDasharray="14 14"
          className="stroke-road-line"
        />
      </svg>
      {scene.decor.map((item, index) => (
        <span
          key={index}
          data-decor={item.kind}
          // Not data-zone: that marks the zones measureIsland reads.
          data-decor-zone={item.zone}
          className="decor"
          style={{ left: item.x, top: item.y }}
        >
          <DecorShape
            kind={item.kind}
            zone={item.zone}
            variant={item.variant}
            art={decorArt}
            size={item.size}
            sway={item.sway}
            delay={item.delay}
          />
        </span>
      ))}
      {scene.artZones.map(({ name, rect }) => (
        <div
          key={name}
          data-night-overlay
          className="night-overlay"
          style={{
            left: rect.left,
            top: rect.top,
            width: rect.right - rect.left,
            height: rect.bottom - rect.top,
          }}
        />
      ))}
      {scene.vignettes.map((slot) => {
        const painting = slot.zone && art[slot.zone]
        return (
          <div
            key={slot.top}
            // Not data-zone: that marks the zones measureIsland reads.
            data-vignette={slot.zone ?? ""}
            className={painting ? "vignette vignette-painted" : "vignette"}
            style={{
              left: slot.left,
              top: slot.top,
              width: slot.right - slot.left,
              height: slot.bottom - slot.top,
            }}
          >
            {painting}
          </div>
        )
      })}
      {scene.lamps.map((lamp, index) => (
        <span
          key={index}
          data-lamp
          className="lamp"
          style={{ left: lamp.x, top: lamp.y }}
        />
      ))}
    </>
  )
}
