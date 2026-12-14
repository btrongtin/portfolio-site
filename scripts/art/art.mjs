// Post-processing for the island art. Run `node scripts/art/art.mjs --help`.

import { existsSync } from "node:fs"
import { mkdir, readFile, stat, writeFile } from "node:fs/promises"
import path from "node:path"
import { parseArgs } from "node:util"

import sharp from "sharp"

import { alphaIoU, bestOffset } from "./lib/align.mjs"
import { frameWindow, patchMark, wheelPlacement } from "./lib/bike.mjs"
import { deltaEOk, meanRgb, srgbToOklab } from "./lib/color.mjs"
import { footFrame, opaqueBounds } from "./lib/frame.mjs"
import { lightAlpha } from "./lib/lights.mjs"
import { assertSafeOutput } from "./lib/paths.mjs"
import {
  cropKeepSize,
  makeSeamless,
  periodicCut,
  seamScore,
} from "./lib/tile.mjs"

// Limits from the art trial spec, section 9.1.
const MAX_SEAM_RATIO = 1.5
const MAX_EDGE_DELTA_E = 0.08
const EDGE_BAND = 0.15
// Alpha at or below this is mask noise, not part of the object.
const TRIM_ALPHA = 8
// Bike sprite: layers from the bottom up; only the hair may be left out.
const BIKE_LAYERS = ["wheel-rear", "wheel-front", "body", "rider", "hair"]
const MIN_BIKE_IOU = 0.97
// Alpha above this counts as the object: the frame and the wheels' size.
const SOLID_ALPHA = 127
const CLEAR = { r: 0, g: 0, b: 0, alpha: 0 }

/** Number option within [min, max]; `fallback` when the option is absent. */
function numberOption(values, name, { fallback, min, max, integer }) {
  const value = values[name] === undefined ? fallback : Number(values[name])
  if (value === undefined) throw new Error(`--${name} is required`)
  if (
    !Number.isFinite(value) ||
    value < min ||
    value > max ||
    (integer && !Number.isInteger(value))
  )
    throw new Error(
      `--${name} must be ${integer ? "a whole number" : "a number"} ` +
        `from ${min} to ${max}, got "${values[name]}"`
    )
  return value
}

/** `--name a,b,c`: exactly `count` numbers. */
function listOption(values, name, count) {
  const list = String(values[name] ?? "")
    .split(/[,x]/)
    .map((part) => (part.trim() === "" ? NaN : Number(part)))
  if (list.length !== count || !list.every(Number.isFinite))
    throw new Error(`--${name} takes ${count} numbers, got "${values[name]}"`)
  return list
}

/** Decodes to 8-bit sRGB pixels, RGBA when `alpha`, RGB otherwise. */
async function readPixels(file, { alpha = false } = {}) {
  const image = sharp(file).toColourspace("srgb")
  const { data, info } = await (
    alpha ? image.ensureAlpha() : image.removeAlpha()
  )
    .raw()
    .toBuffer({ resolveWithObject: true })
  const { width, height, channels } = info
  return { data, width, height, channels }
}

function fromPixels(data, width, height, channels) {
  return sharp(data, { raw: { width, height, channels } })
}

async function save(image, file) {
  await mkdir(path.dirname(path.resolve(file)), { recursive: true })
  const info = await image.toFile(file)
  console.log(
    `${file}: ${info.width}x${info.height}, ${(info.size / 1024).toFixed(1)} KB`
  )
}

async function cropMark([input, output], values) {
  const share = (name, fallback) =>
    numberOption(values, name, { fallback, min: 0.1, max: 1 })
  const keep = share("keep", 0.85)
  const source = await sharp(input).metadata()
  const size = cropKeepSize(
    source.width,
    source.height,
    share("keep-width", keep),
    share("keep-height", keep)
  )
  await save(
    sharp(input)
      .extract({ left: 0, top: 0, ...size })
      .png(),
    output
  )
}

/**
 * `export --trim`: cuts a cutout to its object, then stands it at the bottom
 * centre of a transparent `size` square.
 */
async function trimmedSquare(input, size) {
  const { data, width, height } = await readPixels(input, { alpha: true })
  const alpha = new Uint8Array(width * height)
  for (let i = 0; i < alpha.length; i++) alpha[i] = data[i * 4 + 3]
  const box = opaqueBounds(alpha, width, height, TRIM_ALPHA)
  const { top, left, right, ...object } = footFrame(box, size)
  return sharp(input)
    .extract(box)
    .resize(object.width, object.height, { fit: "fill" })
    .extend({
      top,
      left,
      right,
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    })
}

async function exportWebp([input, output], values) {
  const width = numberOption(values, "width", {
    min: 1,
    max: 16383,
    integer: true,
  })
  const quality = numberOption(values, "quality", {
    fallback: 90,
    min: 1,
    max: 100,
    integer: true,
  })
  if (values.trim && !values.alpha) throw new Error("--trim needs --alpha")
  const source = await sharp(input).metadata()
  if (width > source.width)
    console.warn(
      `warning: enlarging ${source.width}px to ${width}px; upscale first`
    )
  const saturation = numberOption(values, "saturation", {
    fallback: 1,
    min: 0,
    max: 3,
  })
  const image = values.trim
    ? await trimmedSquare(input, width)
    : sharp(input).resize({ width })
  if (saturation !== 1) image.modulate({ saturation })
  if (!values.alpha) image.removeAlpha()
  await save(image.webp({ quality }), output)
}

/** Resizes a square that wraps to `size` and saves it. */
async function saveTile(square, side, size, output) {
  // Resizing clamps at the borders, so resize a 3x3 repeat and keep the middle.
  const repeated = await readPixels(
    await fromPixels(square, side, side, 3)
      .extend({
        top: side,
        bottom: side,
        left: side,
        right: side,
        extendWith: "repeat",
      })
      .png()
      .toBuffer()
  )
  await save(
    fromPixels(repeated.data, repeated.width, repeated.height, 3)
      .resize(size * 3, size * 3)
      .extract({ left: size, top: size, width: size, height: size }),
    output
  )
}

/** `tile --cut`: a whole number of pattern periods, for bricks and grids. */
async function tileFromCut(input, output, values, size) {
  if (values.overlap !== undefined)
    throw new Error("--overlap does not go with --cut, use --fade")
  const whole = { min: 0, max: 16383, integer: true }
  const cut = {
    size: numberOption(values, "cut", { ...whole, min: 2 }),
    left: numberOption(values, "left", { ...whole, fallback: 0 }),
    top: numberOption(values, "top", { ...whole, fallback: 0 }),
    fade: numberOption(values, "fade", { ...whole, fallback: 0 }),
  }
  const { data, width, height } = await readPixels(input)
  const square = periodicCut(data, width, height, 3, cut)
  await saveTile(square, cut.size, size, output)
}

async function tile([input, output], values) {
  const size = numberOption(values, "size", {
    fallback: 512,
    min: 2,
    max: 4096,
    integer: true,
  })
  if (values.cut !== undefined) return tileFromCut(input, output, values, size)
  for (const name of ["left", "top", "fade"])
    if (values[name] !== undefined)
      throw new Error(`--${name} only goes with --cut`)
  const overlap = numberOption(values, "overlap", {
    fallback: 64,
    min: 1,
    max: Math.floor(size / 2),
    integer: true,
  })
  const source = await sharp(input).metadata()
  const side = Math.min(source.width, source.height)
  const square = await readPixels(
    await sharp(input)
      .extract({
        left: Math.floor((source.width - side) / 2),
        top: Math.floor((source.height - side) / 2),
        width: side,
        height: side,
      })
      .png()
      .toBuffer()
  )
  // --overlap is in output pixels; blending happens at the source resolution.
  const band = Math.max(
    1,
    Math.min(Math.floor(side / 2), Math.round((overlap * side) / size))
  )
  const seamless = makeSeamless(square.data, side, side, 3, band)
  await saveTile(seamless, side, size, output)
}

async function checkSeam([input, previewOutput]) {
  const { data, width, height, channels } = await readPixels(input)
  const score = seamScore(data, width, height, channels)
  for (const [name, { seam, inner, ratio }] of Object.entries(score))
    console.log(
      `${name} seam ${seam.toFixed(2)}, inside ${inner.toFixed(2)}, ` +
        `ratio ${ratio.toFixed(2)}`
    )
  const worst = Math.max(score.column.ratio, score.row.ratio)
  console.log(
    `T4 ${worst.toFixed(2)} (limit ${MAX_SEAM_RATIO}): ` +
      (worst <= MAX_SEAM_RATIO ? "PASS" : "FAIL")
  )
  const copies = [0, 1, 2].flatMap((row) =>
    [0, 1, 2].map((column) => ({
      input: data,
      raw: { width, height, channels },
      left: column * width,
      top: row * height,
    }))
  )
  const canvas = sharp({
    create: {
      width: width * 3,
      height: height * 3,
      channels: 3,
      background: { r: 0, g: 0, b: 0 },
    },
  })
  await save(canvas.composite(copies), previewOutput)
}

async function checkEdge([imageFile, tileFile]) {
  const mean = async (file, edge) => {
    const { data, width, height, channels } = await readPixels(file, {
      alpha: true,
    })
    return meanRgb(data, width, height, channels, edge)
  }
  const edge = await mean(imageFile, EDGE_BAND)
  const texture = await mean(tileFile)
  const delta = deltaEOk(srgbToOklab(edge), srgbToOklab(texture))
  const show = (rgb) => rgb.map(Math.round).join(", ")
  console.log(`image edge mean rgb(${show(edge)})`)
  console.log(`tile mean rgb(${show(texture)})`)
  console.log(
    `T3 delta E ${delta.toFixed(3)} (limit ${MAX_EDGE_DELTA_E}): ` +
      (delta <= MAX_EDGE_DELTA_E ? "PASS" : "FAIL")
  )
}

async function lights([input, output], values) {
  const threshold = numberOption(values, "threshold", {
    fallback: 0.78,
    min: 0,
    max: 1,
  })
  const { data, width, height } = await readPixels(input)
  const layer = new Uint8Array(width * height * 4)
  let lit = 0
  for (let i = 0; i < width * height; i++) {
    const rgb = [data[i * 3], data[i * 3 + 1], data[i * 3 + 2]]
    const alpha = Math.round(lightAlpha(rgb, threshold) * 255)
    layer.set(rgb, i * 4)
    layer[i * 4 + 3] = alpha
    if (alpha > 0) lit++
  }
  console.log(`lit pixels: ${((100 * lit) / (width * height)).toFixed(2)}%`)
  await save(
    fromPixels(layer, width, height, 4).blur(1).webp({ quality: 90 }),
    output
  )
}

async function overlay([dayFile, nightFile, output]) {
  const day = await readPixels(dayFile)
  const source = await sharp(nightFile).metadata()
  let night = sharp(nightFile)
  if (source.width !== day.width || source.height !== day.height) {
    console.warn(
      `warning: night is ${source.width}x${source.height}, day is ` +
        `${day.width}x${day.height}; stretching night to match`
    )
    night = night.resize(day.width, day.height, { fit: "fill" })
  }
  const pixels = await readPixels(await night.png().toBuffer())
  const mixed = new Uint8Array(day.data.length)
  for (let i = 0; i < mixed.length; i++)
    mixed[i] = Math.round((day.data[i] + pixels.data[i]) / 2)
  await save(fromPixels(mixed, day.width, day.height, 3), output)
}

async function sizes(files, values) {
  const max = numberOption(values, "max", { min: 0, max: 1_000_000 })
  for (const file of files) {
    const kilobytes = (await stat(file)).size / 1024
    // Not every file is an image; the size check still applies.
    const dimensions = await sharp(file)
      .metadata()
      .then(({ width, height }) => `${width}x${height}, `)
      .catch(() => "")
    const over = kilobytes > max
    if (over) process.exitCode = 1
    console.log(
      `${over ? "OVER" : "ok  "} ${file}: ${dimensions}` +
        `${kilobytes.toFixed(1)} KB (max ${max})`
    )
  }
}

/** The alpha channel of an image, one byte a pixel. */
async function readAlpha(input) {
  const { data, width, height } = await readPixels(input, { alpha: true })
  const alpha = new Uint8Array(width * height)
  for (let i = 0; i < alpha.length; i++) alpha[i] = data[i * 4 + 3]
  return { alpha, width, height }
}

/** PNG of the `rect` part of an image, transparent where it has no pixels. */
async function cutWindow(file, rect) {
  const { width, height } = await sharp(file).metadata()
  const pad = {
    left: Math.max(0, -rect.left),
    top: Math.max(0, -rect.top),
    right: Math.max(0, rect.left + rect.width - width),
    bottom: Math.max(0, rect.top + rect.height - height),
  }
  const padded = await sharp(file)
    .ensureAlpha()
    .extend({ ...pad, background: CLEAR })
    .png()
    .toBuffer()
  return sharp(padded)
    .extract({
      left: rect.left + pad.left,
      top: rect.top + pad.top,
      width: rect.width,
      height: rect.height,
    })
    .png()
    .toBuffer()
}

/** The reference bike, brought into the sprite frame. */
async function bikeFrame(refFile, frame, ground) {
  const { alpha, width, height } = await readAlpha(refFile)
  const box = opaqueBounds(alpha, width, height, SOLID_ALPHA)
  const window = frameWindow(box, frame, ground)
  /** The same part of any aligned image, scaled to the frame. */
  const fit = async (file) =>
    sharp(await cutWindow(file, window))
      .resize(frame.width, frame.height, { fit: "fill" })
      .png()
      .toBuffer()
  return { fit }
}

async function align([refFile, layerFile, output], values) {
  const range = numberOption(values, "range", {
    fallback: 40,
    min: 0,
    max: 200,
    integer: true,
  })
  const ref = await readAlpha(refFile)
  const layer = await readAlpha(layerFile)
  const { width, height } = ref
  if (layer.width !== width || layer.height !== height)
    throw new Error("align needs two images of the same size")
  const { dx, dy } = bestOffset(ref.alpha, layer.alpha, width, height, range)
  console.log(`offset: ${dx}, ${dy}`)
  const moved = await cutWindow(layerFile, {
    left: -dx,
    top: -dy,
    width,
    height,
  })
  await save(sharp(moved), output)
}

async function wheels([input, outdir], values) {
  const circle = (name) => {
    const [x, y, radius] = listOption(values, name, 3)
    return { x, y, radius }
  }
  const source = circle("src")
  const targets = {
    "wheel-rear": circle("rear"),
    "wheel-front": circle("front"),
  }
  let { data, width, height } = await readPixels(input, { alpha: true })
  // The rim's axis can sit a few pixels off the outline's centre.
  const [hubX, hubY] =
    values.hub === undefined
      ? [source.x, source.y]
      : listOption(values, "hub", 2)
  if (values.mark !== undefined)
    data = patchMark(data, width, height, {
      hub: { x: hubX, y: hubY },
      mark: circle("mark"),
      degrees: numberOption(values, "rotate", {
        fallback: 36,
        min: -360,
        max: 360,
      }),
      minRadius: numberOption(values, "min-radius", {
        fallback: 0,
        min: 0,
        max: source.radius,
      }),
      feather: 3,
    })
  for (const [id, target] of Object.entries(targets)) {
    const placed = wheelPlacement(source, target, 4)
    const wheel = await fromPixels(Buffer.from(data), width, height, 4)
      .extract(placed.box)
      .resize(placed.width, placed.height, { fit: "fill" })
      .png()
      .toBuffer()
    const canvas = sharp({
      create: { width, height, channels: 4, background: CLEAR },
    })
    await save(
      canvas
        .composite([{ input: wheel, left: placed.left, top: placed.top }])
        .png(),
      path.join(outdir, `${id}.png`)
    )
  }
}

async function build([workdir, outdir], values) {
  const [frameWidth, frameHeight] = listOption(values, "frame", 2)
  const frame = { width: frameWidth, height: frameHeight }
  const ground = numberOption(values, "ground", {
    fallback: frame.height,
    min: 1,
    max: frame.height,
  })
  const quality = numberOption(values, "quality", {
    fallback: 90,
    min: 1,
    max: 100,
    integer: true,
  })
  const { fit } = await bikeFrame(path.join(workdir, "full.png"), frame, ground)
  await mkdir(outdir, { recursive: true })
  const layers = []
  let bytes = 0
  for (const id of BIKE_LAYERS) {
    const source = path.join(workdir, `${id}.png`)
    if (id === "hair" && !existsSync(source)) continue
    const fitted = await fit(source)
    const { alpha } = await readAlpha(fitted)
    const box = opaqueBounds(alpha, frame.width, frame.height, TRIM_ALPHA)
    const file = `${id}.webp`
    const target = path.join(outdir, file)
    await save(
      sharp(fitted).extract(box).webp({ quality, alphaQuality: 90 }),
      target
    )
    bytes += (await stat(target)).size
    const { left: x, top: y, width, height } = box
    layers.push({ id, file, x, y, width, height })
  }
  await writeFile(
    path.join(outdir, "bike.json"),
    `${JSON.stringify({ frame, ground, layers }, null, 2)}\n`
  )
  console.log(`layers: ${(bytes / 1024).toFixed(1)} KB`)
}

async function check([manifestFile, refFile]) {
  const { frame, ground, layers } = JSON.parse(
    await readFile(manifestFile, "utf8")
  )
  const { fit } = await bikeFrame(refFile, frame, ground)
  const expected = await readAlpha(await fit(refFile))
  const stacked = await sharp({
    create: { ...frame, channels: 4, background: CLEAR },
  })
    .composite(
      layers.map(({ file, x, y }) => ({
        input: path.join(path.dirname(manifestFile), file),
        left: x,
        top: y,
      }))
    )
    .png()
    .toBuffer()
  const actual = await readAlpha(stacked)
  const score = alphaIoU(expected.alpha, actual.alpha)
  const passed = score >= MIN_BIKE_IOU
  if (!passed) process.exitCode = 1
  console.log(
    `T5 ${score.toFixed(4)} (minimum ${MIN_BIKE_IOU}): ` +
      (passed ? "PASS" : "FAIL")
  )
}

// `writes`: the last path is an output file.
const COMMANDS = {
  "crop-mark": {
    usage: "<in> <out> [--keep 0.85] [--keep-width <n>] [--keep-height <n>]",
    help:
      "keep the top-left part, drop the watermark, write PNG; --keep-width 1 " +
      "crops the bottom only",
    files: 2,
    options: {
      keep: { type: "string" },
      "keep-width": { type: "string" },
      "keep-height": { type: "string" },
    },
    writes: true,
    run: cropMark,
  },
  export: {
    usage:
      "<in> <out> --width <px> [--quality 90] [--saturation 1] " +
      "[--alpha [--trim]]",
    help:
      "resize by width, write WebP; --saturation lifts pale paintings; " +
      "--trim cuts a cutout to its object and stands it at the bottom centre " +
      "of a square",
    files: 2,
    options: {
      width: { type: "string" },
      quality: { type: "string" },
      saturation: { type: "string" },
      alpha: { type: "boolean" },
      trim: { type: "boolean" },
    },
    writes: true,
    run: exportWebp,
  },
  tile: {
    usage:
      "<in> <out> [--size 512] [--overlap 64 | " +
      "--cut <px> [--left 0] [--top 0] [--fade 0]]",
    help:
      "make a seamless square tile; --cut takes a whole number of pattern " +
      "periods (source pixels)",
    files: 2,
    options: {
      size: { type: "string" },
      overlap: { type: "string" },
      cut: { type: "string" },
      left: { type: "string" },
      top: { type: "string" },
      fade: { type: "string" },
    },
    writes: true,
    run: tile,
  },
  "check-seam": {
    usage: "<tile> <preview-out>",
    help: "T4 seam score and a 3x3 preview",
    files: 2,
    options: {},
    writes: true,
    run: checkSeam,
  },
  "check-edge": {
    usage: "<image> <tile>",
    help: "T3 colour difference between the image edge and the tile",
    files: 2,
    options: {},
    run: checkEdge,
  },
  lights: {
    usage: "<night> <out> [--threshold 0.78]",
    help: "warm light layer of a night painting, WebP with alpha",
    files: 2,
    options: { threshold: { type: "string" } },
    writes: true,
    run: lights,
  },
  overlay: {
    usage: "<day> <night> <out>",
    help: "50% overlay to review T6",
    files: 3,
    options: {},
    writes: true,
    run: overlay,
  },
  align: {
    usage: "<ref> <layer> <out> [--range 40]",
    help: "shift a cutout so its shape lands on the reference",
    files: 3,
    options: { range: { type: "string" } },
    writes: true,
    run: align,
  },
  wheels: {
    usage:
      "<wheel> <outdir> --src x,y,r --rear x,y,r --front x,y,r " +
      "[--mark x,y,r [--hub x,y] [--rotate 36] [--min-radius 0]]",
    help:
      "put one wheel cutout on both hubs; --mark patches a watermark from " +
      "further round the tyre",
    files: 2,
    options: {
      src: { type: "string" },
      rear: { type: "string" },
      front: { type: "string" },
      mark: { type: "string" },
      hub: { type: "string" },
      rotate: { type: "string" },
      "min-radius": { type: "string" },
    },
    writes: true,
    run: wheels,
  },
  build: {
    usage: "<workdir> <outdir> --frame 288x248 [--ground 248] [--quality 90]",
    help:
      "bike layers in one frame taken from full.png, WebP and bike.json; " +
      "--ground is where the tyres touch the road",
    files: 2,
    options: {
      frame: { type: "string" },
      ground: { type: "string" },
      quality: { type: "string" },
    },
    writes: true,
    run: build,
  },
  check: {
    usage: "<bike.json> <ref>",
    help: "T5: the stacked layers against the reference bike",
    files: 2,
    options: {},
    run: check,
  },
  sizes: {
    usage: "<file...> --max <KB>",
    help: "print sizes, exit 1 if any file is over (1 KB = 1024 bytes)",
    files: Infinity,
    options: { max: { type: "string" } },
    run: sizes,
  },
}

const HELP = [
  "Usage: node scripts/art/art.mjs <command>",
  "",
  ...Object.entries(COMMANDS).flatMap(([name, { usage, help }]) => [
    `  ${name} ${usage}`,
    `      ${help}`,
  ]),
].join("\n")

async function main([name, ...args]) {
  if (name === undefined || name === "--help" || name === "-h") {
    console.log(HELP)
    return
  }
  if (!Object.hasOwn(COMMANDS, name))
    throw new Error(`unknown command "${name}"\n\n${HELP}`)
  const command = COMMANDS[name]
  const { values, positionals } = parseArgs({
    args,
    options: { ...command.options, help: { type: "boolean", short: "h" } },
    allowPositionals: true,
  })
  const usage = `usage: ${name} ${command.usage}`
  if (values.help) {
    console.log(usage)
    return
  }
  const complete =
    command.files === Infinity
      ? positionals.length > 0
      : positionals.length === command.files
  if (!complete) throw new Error(usage)
  if (command.writes)
    assertSafeOutput(positionals.slice(0, -1), positionals.at(-1))
  await command.run(positionals, values)
}

main(process.argv.slice(2)).catch((error) => {
  console.error(error.message)
  process.exitCode = 1
})
