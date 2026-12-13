"use client"

import { useLocale, useTranslations } from "next-intl"

import { Button } from "@/components/ui/button"
import { usePathname, useRouter } from "@/i18n/navigation"
import { routing } from "@/i18n/routing"

export function LocaleSwitcher() {
  const t = useTranslations("locale")
  const locale = useLocale()
  const pathname = usePathname()
  const router = useRouter()
  const target = routing.locales.find((other) => other !== locale)!

  return (
    <Button
      variant="ghost"
      size="sm"
      aria-label={t("ariaLabel")}
      onClick={() =>
        router.replace(`${pathname}${window.location.hash}`, { locale: target })
      }
    >
      {t("switchTo")}
    </Button>
  )
}
