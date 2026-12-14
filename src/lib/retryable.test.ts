import { describe, expect, it } from "vitest"

import { retryable } from "./retryable"

describe("retryable", () => {
  it("loads once and hands every caller the same result", async () => {
    let calls = 0
    const load = retryable(async () => ++calls)
    expect(await Promise.all([load(), load()])).toEqual([1, 1])
    expect(await load()).toBe(1)
  })

  it("forgets a failure so the next call tries again", async () => {
    let calls = 0
    const load = retryable(async () => {
      calls += 1
      if (calls === 1) throw new Error("offline")
      return "loaded"
    })
    await expect(load()).rejects.toThrow("offline")
    expect(await load()).toBe("loaded")
  })
})
