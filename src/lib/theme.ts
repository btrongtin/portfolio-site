export type Theme = "day" | "night"

export const THEME_STORAGE_KEY = "theme"

export function resolveTheme(stored: string | null, hour: number): Theme {
  if (stored === "day" || stored === "night") return stored
  return hour >= 6 && hour < 18 ? "day" : "night"
}

/**
 * Runs inline in <head> before the first paint, serialized with toString().
 * It must stay self-contained (no outer references) and mirror resolveTheme;
 * theme.test.ts checks both.
 */
export function applyInitialTheme(): void {
  let stored: string | null = null
  try {
    stored = window.localStorage.getItem("theme")
  } catch {
    // Storage blocked (private mode): fall back to the time of day.
  }
  const hour = new Date().getHours()
  const night =
    stored === "night" || (stored !== "day" && (hour < 6 || hour >= 18))
  const root = document.documentElement
  root.classList.toggle("dark", night)
  root.style.colorScheme = night ? "dark" : "light"
}

export const themeInitScript: string = `(${applyInitialTheme.toString()})()`
