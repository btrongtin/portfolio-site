import { useTranslations } from "next-intl"

import { profile } from "@/content/profile"

import { LocaleSwitcher } from "./locale-switcher"
import { ThemeToggle } from "./theme-toggle"

const NAV_ITEMS = ["journey", "contact"] as const

export function SiteHeader() {
  const t = useTranslations("nav")

  return (
    <header className="site-header fixed inset-x-header-inset top-header-inset z-40 flex h-header items-center gap-4 rounded-xl border border-glass-border px-4 shadow-md md:px-6">
      <a href="#hero" className="rounded-md text-lg font-bold">
        {profile.displayName}
      </a>
      <nav aria-label={t("ariaLabel")} className="hidden gap-1 md:flex">
        {NAV_ITEMS.map((item) => (
          <a
            key={item}
            href={`#${item}`}
            className="rounded-md px-3 py-1 text-sm font-medium text-muted-foreground hover:text-foreground"
          >
            {t(item)}
          </a>
        ))}
      </nav>
      <div className="ms-auto flex items-center gap-1">
        <LocaleSwitcher />
        <ThemeToggle />
      </div>
    </header>
  )
}
