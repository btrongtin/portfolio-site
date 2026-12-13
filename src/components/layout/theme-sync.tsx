"use client"

import { useLayoutEffect } from "react"

import { restoreTheme } from "@/lib/theme"

/** Re-applies the theme before paint whenever the locale layout remounts. */
export function ThemeSync() {
  useLayoutEffect(restoreTheme, [])
  return null
}
