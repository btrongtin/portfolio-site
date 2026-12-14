// Upscales a painting with Real-ESRGAN, then shrinks it to the target width.
// Usage: node scripts/art/upscale.mjs <in> <out.png> --target-width <px>
// The environment variable REALESRGAN_BIN points to realesrgan-ncnn-vulkan.

import { spawnSync } from "node:child_process"
import { copyFile, mkdir, mkdtemp, rm } from "node:fs/promises"
import path from "node:path"
import { parseArgs } from "node:util"

import sharp from "sharp"

import { assertSafeOutput } from "./lib/paths.mjs"

const MODEL = "realesrgan-x4plus-anime"
const SCALE = 4
const USAGE = "usage: upscale.mjs <in> <out.png> --target-width <px>"

function runRealEsrgan(input, output) {
  const binary = process.env.REALESRGAN_BIN
  if (!binary)
    throw new Error("set REALESRGAN_BIN to the realesrgan-ncnn-vulkan program")
  const { status, error } = spawnSync(
    binary,
    [
      ["-i", input],
      ["-o", output],
      ["-n", MODEL],
      ["-s", String(SCALE)],
      ["-m", path.join(path.dirname(binary), "models")],
    ].flat(),
    { stdio: "inherit" }
  )
  if (error) throw error
  if (status !== 0) throw new Error(`Real-ESRGAN failed with code ${status}`)
}

async function main(args) {
  const { values, positionals } = parseArgs({
    args,
    options: { "target-width": { type: "string" } },
    allowPositionals: true,
  })
  const target = Number(values["target-width"])
  if (
    positionals.length !== 2 ||
    !positionals[1].toLowerCase().endsWith(".png") ||
    !Number.isInteger(target) ||
    target < 1
  )
    throw new Error(USAGE)
  const [input, output] = positionals.map((file) => path.resolve(file))
  assertSafeOutput([input], output)
  const source = await sharp(input).metadata()
  const directory = path.dirname(output)
  await mkdir(directory, { recursive: true })

  if (source.width >= target) {
    if (source.format === "png") await copyFile(input, output)
    else await sharp(input).png().toFile(output)
    console.log(`${output}: already ${source.width}px wide, not upscaled`)
    return
  }
  if (source.width * SCALE < target)
    throw new Error(
      `x${SCALE} of ${source.width}px is still narrower than ${target}px`
    )

  // Next to the output, so large temporary files stay on the same drive.
  const temporary = await mkdtemp(path.join(directory, ".upscale-"))
  try {
    const enlarged = path.join(temporary, "x4.png")
    runRealEsrgan(input, enlarged)
    const info = await sharp(enlarged).resize({ width: target }).toFile(output)
    console.log(`${output}: ${info.width}x${info.height}`)
  } finally {
    await rm(temporary, { recursive: true, force: true })
  }
}

main(process.argv.slice(2)).catch((error) => {
  console.error(error.message)
  process.exitCode = 1
})
