"use client"

import { useEffect, useRef, useState } from "react"

import { DecorShape } from "./decor-shape"
import { measureIsland } from "./measure"
import { buildScene, type Scene } from "./scene"

/**
 * Everything drawn from the real card positions: the road, lamps, decor and
 * scenery slots. Purely decorative, rendered after hydration, out of flow.
 */
export function IslandOverlay() {
  const root = useRef<HTMLDivElement>(null)
  const [scene, setScene] = useState<Scene | null>(null)

  useEffect(() => {
    const main = root.current?.closest<HTMLElement>("[data-island]")
    if (!main) return

    let frame = 0
    let disposed = false
    const rebuild = () => {
      frame = 0
      const measure = measureIsland(main)
      if (measure) setScene(buildScene(measure).scene)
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

    return () => {
      disposed = true
      observer.disconnect()
      cancelAnimationFrame(frame)
    }
  }, [])

  return (
    <div ref={root} className="island-overlay" aria-hidden="true">
      {scene && <SceneLayers scene={scene} />}
    </div>
  )
}

function SceneLayers({ scene }: { scene: Scene }) {
  const { width, height, roadWidth, layout, d } = scene

  return (
    <>
      {scene.vignettes.map((slot) => (
        <div
          key={slot.top}
          data-vignette
          className="vignette"
          style={{
            left: slot.left,
            top: slot.top,
            width: slot.right - slot.left,
            height: slot.bottom - slot.top,
          }}
        />
      ))}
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
      {scene.lamps.map((lamp, index) => (
        <span
          key={index}
          data-lamp
          className="lamp"
          style={{ left: lamp.x, top: lamp.y }}
        />
      ))}
      {scene.decor.map((item, index) => (
        <span
          key={index}
          data-decor={item.kind}
          className="decor"
          style={{ left: item.x, top: item.y }}
        >
          <DecorShape kind={item.kind} size={item.size} delay={item.delay} />
        </span>
      ))}
    </>
  )
}
