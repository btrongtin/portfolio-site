import { useTranslations } from "next-intl"

/** Sits on the open sea, below the island. */
export function SiteFooter() {
  const t = useTranslations("footer")

  return (
    <footer className="flex min-h-36 flex-col items-center justify-center gap-1 px-4 py-12 text-center">
      <p className="text-sm text-foreground">
        {t("copyright", { year: new Date().getFullYear() })}
      </p>
      <p className="text-sm text-foreground">{t("aiCredit")}</p>
    </footer>
  )
}
