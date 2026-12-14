// Which pixels of a night painting are lamp light (no sharp).

import { srgbToOklab } from "./color.mjs"

function smoothstep(from, to, value) {
  const t = Math.min(1, Math.max(0, (value - from) / (to - from)))
  return t * t * (3 - 2 * t)
}

/** Alpha 0..1 of the light layer: close to 1 for bright, warm pixels. */
export function lightAlpha(rgb, threshold = 0.78) {
  const [lightness, a, b] = srgbToOklab(rgb)
  if (b <= 0.04 || a <= -0.02) return 0
  return (
    smoothstep(threshold - 0.08, threshold, lightness) *
    smoothstep(0.04, 0.08, b)
  )
}
