import { useTranslations } from "next-intl"

import { JourneyMap } from "./journey-map"

export function JourneySection() {
  const t = useTranslations("journey")

  return (
    <section
      id="journey"
      aria-labelledby="journey-title"
      className="flex flex-col gap-4"
    >
      <h2 id="journey-title" className="text-2xl font-semibold md:text-3xl">
        {t("title")}
      </h2>
      <p className="max-w-prose text-muted-foreground">{t("intro")}</p>
      <JourneyMap />
    </section>
  )
}
