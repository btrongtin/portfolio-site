import path from "node:path"

import { describe, expect, it } from "vitest"

import { outputProblem } from "./paths.mjs"

const root = path.resolve("repo")
const rawDir = path.join(root, "local", "art", "raw")
const work = path.join(root, "local", "art", "work")

const check = (output, { inputs = [], ignoreCase = false } = {}) =>
  outputProblem({ inputs, output, rawDir, ignoreCase })

describe("outputProblem", () => {
  const source = path.join(work, "tree.png")

  it("accepts an output that is neither an input nor in the raw folder", () => {
    expect(
      check(path.join(work, "tree-cut.png"), { inputs: [source] })
    ).toBeNull()
  })

  it("rejects an output that is one of the inputs", () => {
    const other = path.join(work, "night.png")
    expect(check(source, { inputs: [other, source] })).toMatch(/same file/)
  })

  it("ignores letter case only when asked to", () => {
    const shouted = path.join(work, "TREE.PNG")
    const options = { inputs: [source] }
    expect(check(shouted, { ...options, ignoreCase: true })).toMatch(
      /same file/
    )
    expect(check(shouted, options)).toBeNull()
  })

  it("rejects any output under the raw folder", () => {
    expect(check(path.join(rawDir, "new.png"))).toMatch(/read-only/)
    expect(check(path.join(rawDir, "deeper", "new.png"))).toMatch(/read-only/)
    expect(check(rawDir)).toMatch(/read-only/)
    expect(
      check(path.join(root, "LOCAL", "Art", "Raw", "new.png"), {
        ignoreCase: true,
      })
    ).toMatch(/read-only/)
  })

  it("accepts folders that only look like the raw folder", () => {
    expect(
      check(path.join(root, "local", "art", "raw-copy", "a.png"))
    ).toBeNull()
    expect(check(path.join(work, "raw", "a.png"))).toBeNull()
    expect(check(path.join(rawDir, "..", "a.png"))).toBeNull()
  })
})
