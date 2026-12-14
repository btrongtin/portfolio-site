// Pure crop and seamless-tile maths on raw pixel arrays (no sharp).

/**
 * Weight of the half-shifted image at distance `i` from its seam, inside an
 * overlap band `n` pixels wide.
 */
export function blendWeight(i, n) {
  return (i + 0.5) / n
}

/**
 * Size left after keeping a share of each side from the top-left corner (D34).
 * One share covers both sides unless the height gets its own.
 */
export function cropKeepSize(
  width,
  height,
  keepWidth = 0.85,
  keepHeight = keepWidth
) {
  // The epsilon stops 100 * 0.29 = 28.999999999999996 from losing a pixel.
  const side = (length, keep) => Math.floor(length * keep + 1e-9)
  return {
    width: side(width, keepWidth),
    height: side(height, keepHeight),
  }
}

/** Shifts by half along one axis and fills the resulting seam from `data`. */
function blendAxis(data, width, height, channels, overlap, axis) {
  const length = axis === "x" ? width : height
  const shift = Math.floor(length / 2)
  const seam = length - shift
  const out = new Uint8Array(data.length)
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      const position = axis === "x" ? x : y
      const distance = position < seam ? seam - 1 - position : position - seam
      const weight = distance < overlap ? blendWeight(distance, overlap) : 1
      const moved = (position + shift) % length
      const from = axis === "x" ? y * width + moved : moved * width + x
      const at = (y * width + x) * channels
      for (let c = 0; c < channels; c++)
        out[at + c] = Math.round(
          data[from * channels + c] * weight + data[at + c] * (1 - weight)
        )
    }
  return out
}

/**
 * Returns a copy of the image that wraps in both directions. One axis is done at
 * a time: blending both at once would leave a seam where the arms of the cross
 * reach the border.
 */
export function makeSeamless(data, width, height, channels, overlap) {
  if (overlap < 1 || overlap > Math.floor(Math.min(width, height) / 2))
    throw new Error(`overlap ${overlap} must be between 1 and half the tile`)
  const horizontal = blendAxis(data, width, height, channels, overlap, "x")
  return blendAxis(horizontal, width, height, channels, overlap, "y")
}

/**
 * Cuts a `size` square at (`left`, `top`) out of a pattern that repeats, where
 * `size` is a whole number of periods, so the geometry already wraps. The `fade`
 * pixels past the right and bottom edges are cross-faded into the left and top
 * ones, which only evens out colour: nothing is shifted, so lines do not double.
 */
export function periodicCut(
  data,
  width,
  height,
  channels,
  { left, top, size, fade }
) {
  if (fade < 0 || fade > size)
    throw new Error(`fade ${fade} must be between 0 and the cut ${size}`)
  if (
    left < 0 ||
    top < 0 ||
    left + size + fade > width ||
    top + size + fade > height
  )
    throw new Error(
      `cut ${size} plus fade ${fade} from (${left}, ${top}) must fit ` +
        `inside the ${width}x${height} image`
    )
  const span = size + fade
  const work = new Float32Array(span * span * channels)
  for (let y = 0; y < span; y++) {
    const from = ((top + y) * width + left) * channels
    work.set(data.subarray(from, from + span * channels), y * span * channels)
  }
  /** Fades pixel `at` from pixel `next`, one period further on, towards itself. */
  const blend = (at, next, weight) => {
    for (let c = 0; c < channels; c++)
      work[at * channels + c] =
        work[at * channels + c] * weight +
        work[next * channels + c] * (1 - weight)
  }
  // Columns first, over the extra rows too, so the corner blends all four.
  for (let y = 0; y < span; y++)
    for (let x = 0; x < fade; x++)
      blend(y * span + x, y * span + x + size, blendWeight(x, fade))
  for (let y = 0; y < fade; y++)
    for (let x = 0; x < size; x++)
      blend(y * span + x, (y + size) * span + x, blendWeight(y, fade))
  const out = new Uint8Array(size * size * channels)
  for (let y = 0; y < size; y++)
    for (let i = 0; i < size * channels; i++)
      out[y * size * channels + i] = Math.round(work[y * span * channels + i])
  return out
}

/**
 * T4: mean channel difference across the wrap seam against the mean difference
 * between neighbouring lines inside the tile, for columns and for rows.
 */
export function seamScore(data, width, height, channels) {
  const score = (lines, length, offset) => {
    const difference = (first, second) => {
      let sum = 0
      for (let i = 0; i < length; i++)
        for (let c = 0; c < channels; c++)
          sum += Math.abs(
            data[offset(first, i) * channels + c] -
              data[offset(second, i) * channels + c]
          )
      return sum / (length * channels)
    }
    const seam = difference(lines - 1, 0)
    let total = 0
    for (let line = 0; line < lines - 1; line++)
      total += difference(line, line + 1)
    const inner = total / (lines - 1)
    const ratio = seam === 0 ? 0 : seam / inner
    return { seam, inner, ratio }
  }
  return {
    column: score(width, height, (x, y) => y * width + x),
    row: score(height, width, (y, x) => y * width + x),
  }
}
