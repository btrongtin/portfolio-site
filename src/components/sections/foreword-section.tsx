import { useTranslations } from "next-intl"

export function ForewordSection() {
  const t = useTranslations("foreword")

  return (
    <section
      id="foreword"
      aria-labelledby="foreword-title"
      className="flex flex-col gap-4"
    >
      <h2 id="foreword-title" className="text-2xl font-semibold md:text-3xl">
        {t("title")}
      </h2>
      <p className="max-w-prose text-lg leading-relaxed">{t("body")}</p>
    </section>
  )
}
