import { use } from "react"
import { useTranslations } from "next-intl"
import { setRequestLocale } from "next-intl/server"

const SECTIONS = [
  "hero",
  "journey",
  "geocomply",
  "saola-labs",
  "vietnam-silicon",
  "foreword",
  "contact",
]

export default function Page({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = use(params)
  setRequestLocale(locale)
  const t = useTranslations("hero")

  return (
    <main id="main" className="mx-auto w-full max-w-content p-frame">
      <h1>{t("name")}</h1>
      {SECTIONS.map((id) => (
        <section key={id} id={id} className="min-h-screen" />
      ))}
    </main>
  )
}
