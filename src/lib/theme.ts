export type Theme = "day" | "night"

export const THEME_STORAGE_KEY = "theme"

export function resolveTheme(stored: string | null, hour: number): Theme {
  if (stored === "day" || stored === "night") return stored
  return hour >= 6 && hour < 18 ? "day" : "night"
}

/** Theme currently on screen; outlives client-side navigations. */
let shown: Theme | null = null

export function applyTheme(theme: Theme): void {
  shown = theme
  const root = document.documentElement
  root.classList.toggle("dark", theme === "night")
  root.style.colorScheme = theme === "night" ? "dark" : "light"
}

/**
 * A client-side locale switch remounts <html> and drops what the init script
 * and the toggle set on it. The first call records the theme, later calls put
 * it back. Kept in memory so it also works when storage is blocked.
 */
export function restoreTheme(): void {
  if (shown) applyTheme(shown)
  else
    shown = document.documentElement.classList.contains("dark")
      ? "night"
      : "day"
}
