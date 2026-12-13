/*
 * The bike, its exhaust smoke and the trees it brushes past, all driven by one
 * animation frame loop (phase 2 spec, section 7). The loop only writes styles:
 * positions come from the road samples, never from the layout.
 */
import { BIKE, SHAKE, SMOKE } from "@/lib/route/config"
import { tangentAtArc } from "@/lib/route/path"
import { bikePose, facingAt, type Pose } from "@/lib/route/pose"
import { arcAtProgress, scrollProgress, smoothArc } from "@/lib/route/progress"
import type { Facing, Layout, Point, Sample } from "@/lib/route/types"

export type Tree = Point & { element: Element }

export function createRide(
  bike: HTMLElement,
  sprite: HTMLElement,
  puffs: HTMLElement[]
) {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)")

  let samples: Sample[] | null = null
  let layout: Layout = "desktop"
  let trees: Tree[] = []
  const shakingUntil = new WeakMap<Element, number>()
  /** Scroll range, cached so a frame never has to read layout. */
  let viewport = { scrollHeight: 0, innerHeight: 0 }

  let s = 0
  let motion: Facing = 1
  let facing: Facing = 1
  let lastTime = 0
  let lastPuff = -Infinity
  let lastShake = 0
  let nextPuff = 0
  let frame = 0

  const measureViewport = () => {
    viewport = {
      scrollHeight: document.documentElement.scrollHeight,
      innerHeight: window.innerHeight,
    }
  }

  const targetArc = (road: Sample[]) =>
    arcAtProgress(
      road,
      scrollProgress(
        window.scrollY,
        viewport.scrollHeight,
        viewport.innerHeight
      )
    )

  const request = () => {
    if (!frame && !document.hidden) frame = requestAnimationFrame(tick)
  }

  const draw = (road: Sample[], jumped: boolean): Pose => {
    const previous = jumped ? facingAt(road, s, motion) : facing
    const pose = bikePose(road, s, motion, previous)
    facing = pose.facing
    const anchor = BIKE.anchorY * 100
    bike.style.transform = `translate(${pose.x}px, ${pose.y}px)`
    sprite.style.transform = `translate(-50%, -${anchor}%) scale(${BIKE.scale[layout]}) scaleX(${pose.facing}) rotate(${pose.tiltDeg}deg)`
    bike.dataset.facing = String(pose.facing)
    return pose
  }

  const puff = (road: Sample[], pose: Pose) => {
    const tangent = tangentAtArc(road, s, BIKE.tangentWindow)
    const length = Math.hypot(tangent.x, tangent.y) || 1
    const x = pose.x - (tangent.x / length) * motion * SMOKE.back
    const y = pose.y - (tangent.y / length) * motion * SMOKE.back - SMOKE.up
    const element = puffs[nextPuff]
    nextPuff = (nextPuff + 1) % puffs.length
    element.animate(
      [
        { transform: `translate(${x}px, ${y}px) scale(0.4)`, opacity: 0.85 },
        {
          transform: `translate(${x}px, ${y - 10}px) scale(1.8)`,
          opacity: 0,
        },
      ],
      { duration: SMOKE.durationMs, easing: "ease-out", fill: "forwards" }
    )
  }

  const shakeTrees = (pose: Pose, now: number) => {
    let low = 0
    let high = trees.length
    while (low < high) {
      const mid = (low + high) >> 1
      if (trees[mid].y < pose.y - SHAKE.yBand) low = mid + 1
      else high = mid
    }
    for (let i = low; i < trees.length; i++) {
      const { x, y, element } = trees[i]
      if (y > pose.y + SHAKE.yBand) break
      if (Math.hypot(x - pose.x, y - pose.y) > SHAKE.radius) continue
      if ((shakingUntil.get(element) ?? 0) > now) continue
      shakingUntil.set(element, now + SHAKE.durationMs)
      element.animate(
        [0, -6, 5, -3, 0].map((deg) => ({ transform: `rotate(${deg}deg)` })),
        SHAKE.durationMs
      )
    }
  }

  const tick = (now: number) => {
    frame = 0
    if (!samples) return
    const dt = lastTime ? Math.min(now - lastTime, 100) : 16
    lastTime = now

    const target = targetArc(samples)
    if (target !== s) motion = target > s ? 1 : -1
    const previous = s
    const reduced = reducedMotion.matches
    s = reduced ? target : smoothArc(s, target, dt, BIKE.tauMs)
    // A step longer than the tangent window may skip the bend that turns it.
    const step = Math.abs(s - previous)
    const pose = draw(samples, step > 2 * BIKE.tangentWindow)

    if (!reduced && dt > 0) {
      const speed = (step / dt) * 1000
      if (speed > SMOKE.minSpeed && now - lastPuff >= SMOKE.intervalMs) {
        lastPuff = now
        puff(samples, pose)
      }
      if (step > 0 && now - lastShake >= SHAKE.checkEveryMs) {
        lastShake = now
        shakeTrees(pose, now)
      }
    }

    bike.dataset.moving = String(s !== target)
    if (s !== target || now - lastPuff < SMOKE.durationMs) request()
    else lastTime = 0
  }

  const onResize = () => {
    measureViewport()
    request()
  }
  const onVisibility = () => {
    const root = document.documentElement
    if (document.hidden) {
      cancelAnimationFrame(frame)
      frame = 0
      lastTime = 0
      root.dataset.tabHidden = ""
    } else {
      delete root.dataset.tabHidden
      request()
    }
  }

  window.addEventListener("scroll", request, { passive: true })
  window.addEventListener("resize", onResize)
  document.addEventListener("visibilitychange", onVisibility)
  reducedMotion.addEventListener("change", request)
  onVisibility()

  return {
    /** New road after a measurement: the bike jumps to the same progress. */
    setRoad(road: Sample[], nextLayout: Layout) {
      samples = road
      layout = nextLayout
      measureViewport()
      s = targetArc(road)
      draw(road, true)
      bike.dataset.moving = "false"
      bike.dataset.ready = "true"
      request()
    },
    setTrees(next: Tree[]) {
      trees = [...next].sort((a, b) => a.y - b.y)
    },
    destroy() {
      cancelAnimationFrame(frame)
      window.removeEventListener("scroll", request)
      window.removeEventListener("resize", onResize)
      document.removeEventListener("visibilitychange", onVisibility)
      reducedMotion.removeEventListener("change", request)
      delete document.documentElement.dataset.tabHidden
    },
  }
}
