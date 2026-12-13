import { useTranslations } from "next-intl"

export function SkipLink() {
  const t = useTranslations("a11y")

  return (
    <a
      href="#main"
      className="fixed top-0 left-road z-30 -translate-y-full rounded-lg bg-popover px-4 py-2 text-sm font-medium text-popover-foreground focus:translate-y-road focus:shadow-md"
    >
      {t("skipToContent")}
    </a>
  )
}
