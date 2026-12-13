"use client"

import { Moon, Sun } from "lucide-react"
import { useTranslations } from "next-intl"

import { Button } from "@/components/ui/button"
import { applyTheme, THEME_STORAGE_KEY, type Theme } from "@/lib/theme"

export function ThemeToggle() {
  const t = useTranslations("theme")

  // Icon and label are picked by the `dark:` variant, not by state, so the
  // server markup is right for both themes and hydration cannot mismatch.
  function toggle() {
    const night = document.documentElement.classList.contains("dark")
    const next: Theme = night ? "day" : "night"
    applyTheme(next)
    try {
      localStorage.setItem(THEME_STORAGE_KEY, next)
    } catch {
      // Storage blocked: the choice lasts for this page view only.
    }
  }

  return (
    <Button variant="ghost" size="icon" onClick={toggle}>
      <Sun aria-hidden="true" className="hidden dark:block" />
      <Moon aria-hidden="true" className="dark:hidden" />
      <span className="sr-only">
        <span className="dark:hidden">{t("toNight")}</span>
        <span className="hidden dark:inline">{t("toDay")}</span>
      </span>
    </Button>
  )
}
