// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { resolveTheme, THEME_STORAGE_KEY } from "./theme"
import {
  applyInitialTheme,
  heroPreloadScript,
  isNightAtLoad,
  themeInitScript,
} from "./theme-init"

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

    applyInitialTheme(isNightAtLoad)

    const night = resolveTheme(stored, hour) === "night"
    expect(root.classList.contains("dark")).toBe(night)
    expect(root.style.colorScheme).toBe(night ? "dark" : "light")
  })

  it("survives blocked storage", () => {
    setHour(20)
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("blocked")
    })

    expect(() => applyInitialTheme(isNightAtLoad)).not.toThrow()
    expect(root.classList.contains("dark")).toBe(true)
  })

  it("themeInitScript is self-contained", () => {
    setHour(10)
    localStorage.setItem(THEME_STORAGE_KEY, "night")

    new Function(themeInitScript)()

    expect(root.classList.contains("dark")).toBe(true)
  })
})

// The painted Hero is the LCP image: its preload is picked with the theme.
describe("hero preload", () => {
  const preloads = () => [
    ...document.head.querySelectorAll('link[rel="preload"][as="image"]'),
  ]

  beforeEach(() => {
    root.setAttribute("data-hero-day", "/day-a 640w, /day-b 1200w")
    root.setAttribute("data-hero-night", "/night-a 640w, /night-b 1200w")
    root.setAttribute("data-hero-sizes", "100vw")
  })

  afterEach(() => {
    for (const name of ["data-hero-day", "data-hero-night", "data-hero-sizes"])
      root.removeAttribute(name)
    for (const link of preloads()) link.remove()
  })

  it.each([
    ["day", "/day-a 640w, /day-b 1200w"],
    ["night", "/night-a 640w, /night-b 1200w"],
  ])("preloads only the %s painting", (stored, srcset) => {
    localStorage.setItem(THEME_STORAGE_KEY, stored)

    new Function(heroPreloadScript)()

    expect(preloads()).toHaveLength(1)
    const [link] = preloads()
    expect(link.getAttribute("imagesrcset")).toBe(srcset)
    expect(link.getAttribute("imagesizes")).toBe("100vw")
    expect(link.getAttribute("fetchpriority")).toBe("high")
    expect(link.hasAttribute("href")).toBe(false)
  })

  it("does nothing without the paintings on <html>", () => {
    root.removeAttribute("data-hero-day")
    localStorage.setItem(THEME_STORAGE_KEY, "day")

    new Function(heroPreloadScript)()

    expect(preloads()).toHaveLength(0)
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
