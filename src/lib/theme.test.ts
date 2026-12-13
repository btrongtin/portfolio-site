// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import {
  applyInitialTheme,
  resolveTheme,
  THEME_STORAGE_KEY,
  themeInitScript,
} from "./theme"

const root = document.documentElement

const setHour = (hour: number) =>
  vi.setSystemTime(new Date(2026, 0, 1, hour, 30))

beforeEach(() => {
  vi.useFakeTimers()
  localStorage.clear()
  root.className = ""
  root.style.colorScheme = ""
})

afterEach(() => {
  vi.useRealTimers()
  vi.restoreAllMocks()
})

describe("resolveTheme", () => {
  it.each([
    ["night", 10, "night"],
    ["day", 23, "day"],
    ["dark", 10, "day"],
    [null, 5, "night"],
    [null, 6, "day"],
    [null, 17, "day"],
    [null, 18, "night"],
    [null, 23, "night"],
  ])("stored %s at %i h is %s", (stored, hour, expected) => {
    expect(resolveTheme(stored, hour)).toBe(expected)
  })
})

describe("applyInitialTheme", () => {
  const cases = [null, "day", "night", "dark"].flatMap((stored) =>
    [5, 6, 17, 18].map((hour) => [stored, hour] as const)
  )

  it.each(cases)("matches resolveTheme (stored %s, %i h)", (stored, hour) => {
    setHour(hour)
    if (stored !== null) localStorage.setItem(THEME_STORAGE_KEY, stored)

    applyInitialTheme()

    const night = resolveTheme(stored, hour) === "night"
    expect(root.classList.contains("dark")).toBe(night)
    expect(root.style.colorScheme).toBe(night ? "dark" : "light")
  })

  it("survives blocked storage", () => {
    setHour(20)
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("blocked")
    })

    expect(() => applyInitialTheme()).not.toThrow()
    expect(root.classList.contains("dark")).toBe(true)
  })

  it("themeInitScript is self-contained", () => {
    setHour(10)
    localStorage.setItem(THEME_STORAGE_KEY, "night")

    new Function(themeInitScript)()

    expect(root.classList.contains("dark")).toBe(true)
  })
})

// Switching locale remounts <html>, and React drops the class and style.
describe("restoreTheme", () => {
  const resetHtml = () => root.removeAttribute("class")

  const fresh = async () => {
    vi.resetModules()
    return import("./theme")
  }

  it("puts back the theme the init script had set", async () => {
    const theme = await fresh()
    root.classList.add("dark")
    theme.restoreTheme()

    resetHtml()
    theme.restoreTheme()

    expect(root.classList.contains("dark")).toBe(true)
    expect(root.style.colorScheme).toBe("dark")
  })

  it("puts back the latest choice, without reading storage", async () => {
    const theme = await fresh()
    theme.restoreTheme()
    theme.applyTheme("night")

    resetHtml()
    theme.restoreTheme()

    expect(root.classList.contains("dark")).toBe(true)
  })
})
