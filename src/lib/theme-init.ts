/*
 * Code that runs before hydration. It is kept apart from theme.ts, which
 * client components import, so this source never ships in a JS bundle.
 */

/*
 * The functions below run inline in <head>, serialized with toString(). Each
 * must stay self-contained (no outer references): what one needs from another
 * is passed in. theme.test.ts checks that they mirror resolveTheme.
 */
export function isNightAtLoad(): boolean {
  let stored: string | null = null
  try {
    stored = window.localStorage.getItem("theme")
  } catch {
    // Storage blocked (private mode): fall back to the time of day.
  }
  const hour = new Date().getHours()
  return stored === "night" || (stored !== "day" && (hour < 6 || hour >= 18))
}

/** Before the first paint. */
export function applyInitialTheme(isNight: () => boolean): void {
  const night = isNight()
  const root = document.documentElement
  root.classList.toggle("dark", night)
  root.style.colorScheme = night ? "dark" : "light"
}

/**
 * The painted Hero is the largest thing on screen and its <img> is lazy, so
 * that the other theme's file is never fetched. Ask for this theme's one here.
 * An async module script, so it does not wait for the stylesheet.
 */
export function preloadHero(isNight: () => boolean): void {
  const root = document.documentElement
  const srcset = root.getAttribute(
    isNight() ? "data-hero-night" : "data-hero-day"
  )
  if (!srcset) return
  const link = document.createElement("link")
  link.setAttribute("rel", "preload")
  link.setAttribute("as", "image")
  link.setAttribute("imagesrcset", srcset)
  link.setAttribute("imagesizes", root.getAttribute("data-hero-sizes") ?? "")
  link.setAttribute("fetchpriority", "high")
  document.head.appendChild(link)
}

export const themeInitScript: string = `(${applyInitialTheme.toString()})(${isNightAtLoad.toString()})`

export const heroPreloadScript: string = `(${preloadHero.toString()})(${isNightAtLoad.toString()})`
