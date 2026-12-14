// Trimming a cutout and standing it at the bottom of a square (no sharp).

/** The tightest box around the pixels with alpha above `threshold` (0..255). */
export function opaqueBounds(alpha, width, height, threshold) {
  let left = width
  let top = height
  let right = -1
  let bottom = -1
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      if (alpha[y * width + x] <= threshold) continue
      left = Math.min(left, x)
      top = Math.min(top, y)
      right = Math.max(right, x)
      bottom = Math.max(bottom, y)
    }
  if (right < 0) throw new Error("the image is fully transparent")
  return { left, top, width: right - left + 1, height: bottom - top + 1 }
}

/**
 * Where an object of the box's shape goes in a `size` square: as large as it
 * fits, centred, feet on the bottom edge. `top`, `left` and `right` are the
 * transparent margins around the resized `width` x `height`.
 */
export function footFrame(box, size) {
  const scale = size / Math.max(box.width, box.height)
  const width = Math.max(1, Math.round(box.width * scale))
  const height = Math.max(1, Math.round(box.height * scale))
  const left = Math.floor((size - width) / 2)
  return {
    width,
    height,
    left,
    right: size - width - left,
    top: size - height,
  }
}
