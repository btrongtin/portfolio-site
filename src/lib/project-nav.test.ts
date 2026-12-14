import { describe, expect, it } from "vitest"

import { navState, stepProject } from "./project-nav"

describe("stepProject", () => {
  it("moves one project and stops at both ends", () => {
    expect(stepProject(0, 1, 3)).toBe(1)
    expect(stepProject(2, 1, 3)).toBe(2)
    expect(stepProject(0, -1, 3)).toBe(0)
  })
})

describe("navState", () => {
  it("disables the direction that would leave the list", () => {
    expect(navState(0, 3)).toEqual({ canPrev: false, canNext: true })
    expect(navState(1, 3)).toEqual({ canPrev: true, canNext: true })
    expect(navState(2, 3)).toEqual({ canPrev: true, canNext: false })
    expect(navState(0, 1)).toEqual({ canPrev: false, canNext: false })
  })
})
