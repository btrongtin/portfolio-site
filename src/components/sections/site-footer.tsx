import { useTranslations } from "next-intl"

/** Sits on the open sea, below the island. */
export function SiteFooter() {
  const t = useTranslations("footer")

  return (
    <footer className="flex min-h-36 items-center justify-center px-4 py-12">
      <p className="text-sm text-foreground">
        {t("copyright", { year: new Date().getFullYear() })}
      </p>
    </footer>
  )
}
