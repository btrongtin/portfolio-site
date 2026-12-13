import { useLocale, useTranslations } from "next-intl"

import { companies } from "@/content/companies"
import type { Locale } from "@/content/types"
import { formatPeriod } from "@/lib/format"

import { MapSlotLink } from "./map-slot"

export function JourneySection() {
  const t = useTranslations("journey")
  const company = useTranslations("company")
  const locale = useLocale() as Locale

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
      {/* DOM order is chronological; the grid areas set the screen position. */}
      <div className="journey-map gap-3 md:gap-4">
        {companies.map((item) => (
          <MapSlotLink
            key={item.id}
            href={`#${item.id}`}
            position={item.mapSlot}
            title={item.name}
          >
            <span className="text-sm font-medium">{item.role[locale]}</span>
            <span className="text-sm text-muted-foreground">
              {formatPeriod(item.start, item.end, company("present"))}
            </span>
          </MapSlotLink>
        ))}
        <MapSlotLink href="#contact" position="next" title={t("next.title")}>
          <span className="text-sm text-muted-foreground">
            {t("next.body")}
          </span>
          <span className="mt-auto pt-2 text-sm font-semibold text-primary">
            {t("next.cta")}
          </span>
        </MapSlotLink>
      </div>
    </section>
  )
}
