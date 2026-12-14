// Pure colour maths on plain number arrays (no sharp).

function toLinear(channel) {
  const c = channel / 255
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
}

/** sRGB [r, g, b] in 0..255 to OKLab [L, a, b]. */
export function srgbToOklab(rgb) {
  const [r, g, b] = rgb.map(toLinear)
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b)
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b)
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b)
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ]
}

/** Euclidean distance between two OKLab colours. */
export function deltaEOk(lab1, lab2) {
  return Math.hypot(lab1[0] - lab2[0], lab1[1] - lab2[1], lab1[2] - lab2[2])
}

/**
 * Mean [r, g, b] of raw RGB or RGBA pixels, weighted by alpha when present.
 * With `edge` (0..1), only the outer band of that fraction of each side counts.
 */
export function meanRgb(data, width, height, channels, edge) {
  const bandX =
    edge === undefined ? width : Math.max(1, Math.round(width * edge))
  const bandY =
    edge === undefined ? height : Math.max(1, Math.round(height * edge))
  const sum = [0, 0, 0]
  let total = 0
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      const inBand =
        x < bandX || x >= width - bandX || y < bandY || y >= height - bandY
      if (!inBand) continue
      const i = (y * width + x) * channels
      const weight = channels === 4 ? data[i + 3] / 255 : 1
      for (let c = 0; c < 3; c++) sum[c] += data[i + c] * weight
      total += weight
    }
  if (total === 0) throw new Error("no opaque pixels to average")
  return sum.map((value) => value / total)
}
