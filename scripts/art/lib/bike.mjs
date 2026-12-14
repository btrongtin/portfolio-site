// Geometry of the layered bike sprite (no sharp).

/**
 * Where a wheel cutout goes: `box` is what to cut around the source wheel
 * (circles are {x, y, radius}), the rest is where that cut lands once its
 * radius matches the target's.
 */
export function wheelPlacement(source, target, margin) {
  const half = Math.ceil(source.radius + margin)
  const box = {
    left: Math.round(source.x) - half,
    top: Math.round(source.y) - half,
    width: 2 * half,
    height: 2 * half,
  }
  const scale = target.radius / source.radius
  return {
    box,
    left: Math.round(target.x - (source.x - box.left) * scale),
    top: Math.round(target.y - (source.y - box.top) * scale),
    width: Math.round(box.width * scale),
    height: Math.round(box.height * scale),
  }
}

/**
 * The part of the source that becomes the sprite frame: the object's box as
 * large as it fits above `ground` (frame units from the top, where the tyres
 * touch the road), centred, its foot on that line.
 */
export function frameWindow(box, frame, ground) {
  const scale = Math.min(frame.width / box.width, ground / box.height)
  return {
    left: Math.round(box.left - (frame.width - box.width * scale) / 2 / scale),
    top: Math.round(box.top - (ground - box.height * scale) / scale),
    width: Math.round(frame.width / scale),
    height: Math.round(frame.height / scale),
  }
}

/** Bilinear sample of RGBA pixels, colour weighted by alpha. */
function sample(data, width, height, x, y) {
  const x0 = Math.floor(x)
  const y0 = Math.floor(y)
  const sum = [0, 0, 0, 0]
  for (const [px, wx] of [
    [x0, 1 - (x - x0)],
    [x0 + 1, x - x0],
  ])
    for (const [py, wy] of [
      [y0, 1 - (y - y0)],
      [y0 + 1, y - y0],
    ]) {
      if (px < 0 || py < 0 || px >= width || py >= height) continue
      const i = (py * width + px) * 4
      const alpha = data[i + 3] * wx * wy
      for (let c = 0; c < 3; c++) sum[c] += data[i + c] * alpha
      sum[3] += alpha
    }
  return sum
}

/**
 * Removes a mark from something rotationally symmetric, such as a tyre: each
 * pixel of the diamond `mark` is replaced by the one at the same distance from
 * `hub`, `degrees` further round. Pixels closer to the hub than `minRadius`
 * are left alone; `feather` blends the edge of the diamond.
 */
export function patchMark(
  data,
  width,
  height,
  { hub, mark, degrees, minRadius = 0, feather = 0 }
) {
  const out = data.slice()
  const turn = (degrees * Math.PI) / 180
  const cos = Math.cos(turn)
  const sin = Math.sin(turn)
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      const inside = mark.radius - Math.abs(x - mark.x) - Math.abs(y - mark.y)
      if (inside < 0) continue
      const dx = x - hub.x
      const dy = y - hub.y
      if (Math.hypot(dx, dy) < minRadius) continue
      const weight = feather > 0 ? Math.min(1, inside / feather) : 1
      const source = sample(
        data,
        width,
        height,
        hub.x + dx * cos - dy * sin,
        hub.y + dx * sin + dy * cos
      )
      const i = (y * width + x) * 4
      const kept = data[i + 3] * (1 - weight)
      const alpha = source[3] * weight + kept
      for (let c = 0; c < 3; c++)
        out[i + c] = alpha
          ? Math.round((source[c] * weight + data[i + c] * kept) / alpha)
          : 0
      out[i + 3] = Math.round(alpha)
    }
  return out
}
