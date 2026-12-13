import { use } from "react"
import { useTranslations } from "next-intl"
import { setRequestLocale } from "next-intl/server"

import { ThemeToggle } from "@/components/layout/theme-toggle"

export default function Page({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = use(params)
  setRequestLocale(locale)
  const t = useTranslations("hero")

  return (
    <main id="main">
      <h1>{t("name")}</h1>
      <ThemeToggle />
    </main>
  )
}
