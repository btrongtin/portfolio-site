// Keeps the scripts from overwriting an input or the owner's raw images.

import { realpathSync } from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"

const RAW_DIR = fileURLToPath(
  new URL("../../../local/art/raw", import.meta.url)
)

/** Why `output` must not be written, or null. All paths are absolute. */
export function outputProblem({ inputs, output, rawDir, ignoreCase }) {
  const fold = (file) => (ignoreCase ? file.toLowerCase() : file)
  const target = fold(output)
  if (inputs.some((input) => fold(input) === target))
    return `input and output are the same file: ${output}`
  const fromRaw = path.relative(fold(rawDir), target)
  const outsideRaw =
    fromRaw === ".." ||
    fromRaw.startsWith(`..${path.sep}`) ||
    path.isAbsolute(fromRaw)
  return outsideRaw
    ? null
    : `local/art/raw/ is read-only, choose another output: ${output}`
}

/** Absolute path with links and short names resolved as far as it exists. */
function realPath(file) {
  const absolute = path.resolve(file)
  try {
    return realpathSync.native(absolute)
  } catch {
    const parent = path.dirname(absolute)
    return parent === absolute
      ? absolute
      : path.join(realPath(parent), path.basename(absolute))
  }
}

/** Throws before a script writes over an input or into local/art/raw/. */
export function assertSafeOutput(inputs, output) {
  const problem = outputProblem({
    inputs: inputs.map(realPath),
    output: realPath(output),
    rawDir: realPath(RAW_DIR),
    ignoreCase: process.platform === "win32",
  })
  if (problem) throw new Error(problem)
}
