import { describe, expect, it } from "vitest"

import en from "../../messages/en.json"
import vi from "../../messages/vi.json"

type Tree = { [key: string]: string | Tree }

function flatten(tree: Tree, prefix = ""): [string, string][] {
  return Object.entries(tree).flatMap(([key, value]) =>
    typeof value === "string"
      ? [[prefix + key, value] as [string, string]]
      : flatten(value, `${prefix}${key}.`)
  )
}

const keys = (tree: Tree) =>
  flatten(tree)
    .map(([key]) => key)
    .sort()

describe("messages", () => {
  it("vi and en have identical key sets", () => {
    expect(keys(vi)).toEqual(keys(en))
  })

  it("no empty strings", () => {
    for (const [key, value] of [...flatten(vi), ...flatten(en)]) {
      expect(value.trim(), key).not.toBe("")
    }
  })

  it("hero.name is Tín in both", () => {
    expect(vi.hero.name).toBe("Tín")
    expect(en.hero.name).toBe("Tín")
  })
})
