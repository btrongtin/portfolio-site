import { describe, expect, it } from "vitest"

import { formatPeriod } from "./format"

describe("formatPeriod", () => {
  it("formats a closed range with a spaced en dash", () => {
    expect(formatPeriod("2022-05", "2024-06", "nay")).toBe("05/2022 – 06/2024")
  })

  it("uses the present label when end is null", () => {
    expect(formatPeriod("2025-05", null, "nay")).toBe("05/2025 – nay")
    expect(formatPeriod("2025-05", null, "Present")).toBe("05/2025 – Present")
  })
})
