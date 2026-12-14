// Overlap of two alpha masks of the same size (no sharp).

/** Intersection over union of the pixels with alpha above `threshold` (0..1). */
export function alphaIoU(a, b, threshold = 0.5) {
  const limit = threshold * 255
  let both = 0
  let either = 0
  for (let i = 0; i < a.length; i++) {
    const inA = a[i] > limit
    const inB = b[i] > limit
    if (inA && inB) both++
    if (inA || inB) either++
  }
  // Two empty masks are identical.
  return either === 0 ? 1 : both / either
}

/**
 * The translation to apply to `layer` so that it lands on `ref`, searched in
 * [-range, range] on both axes. Ties go to the smallest move.
 *
 * Pixels pushed outside the frame still count towards the union, so the union
 * only depends on the intersection and the best IoU is the largest intersection.
 */
export function bestOffset(ref, layer, width, height, range, threshold = 0.5) {
  const limit = threshold * 255
  const points = []
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++)
      if (layer[y * width + x] > limit) points.push([x, y])

  let best = { dx: 0, dy: 0 }
  let bestCount = -1
  for (let dy = -range; dy <= range; dy++)
    for (let dx = -range; dx <= range; dx++) {
      let count = 0
      for (const [x, y] of points) {
        const tx = x + dx
        const ty = y + dy
        if (tx >= 0 && tx < width && ty >= 0 && ty < height)
          if (ref[ty * width + tx] > limit) count++
      }
      const nearer =
        Math.abs(dx) + Math.abs(dy) < Math.abs(best.dx) + Math.abs(best.dy)
      if (count > bestCount || (count === bestCount && nearer)) {
        best = { dx, dy }
        bestCount = count
      }
    }
  return best
}
