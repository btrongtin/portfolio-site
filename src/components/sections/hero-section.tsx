import { useLocale, useTranslations } from "next-intl"

import { ExternalLink } from "@/components/layout/external-link"
import { buttonVariants } from "@/components/ui/button"
import { profile } from "@/content/profile"
import type { Locale } from "@/content/types"

export function HeroSection() {
  const t = useTranslations("hero")
  const contact = useTranslations("contact")
  const locale = useLocale() as Locale

  return (
    <section
      id="hero"
      aria-labelledby="hero-title"
      className="flex flex-col items-start gap-4 py-8 md:py-16"
    >
      <p className="text-lg text-muted-foreground">{t("greeting")}</p>
      <h1 id="hero-title" className="text-6xl font-bold md:text-7xl">
        {profile.displayName}
      </h1>
      <p className="text-xl font-semibold text-balance md:text-2xl">
        {t("role", { years: profile.yearsOfExperience })}
      </p>
      <p className="max-w-prose text-base leading-relaxed text-muted-foreground">
        {t("summary")}
      </p>
      <div className="mt-2 flex flex-wrap items-center gap-3">
        <ExternalLink
          href={profile.cvUrl[locale]}
          className={buttonVariants({ size: "lg" })}
        >
          {t("cta.cv")}
        </ExternalLink>
        <a
          href="#contact"
          className={buttonVariants({ size: "lg", variant: "outline" })}
        >
          {t("cta.contact")}
        </a>
        <ExternalLink
          href={profile.linkedinUrl}
          className={buttonVariants({ size: "lg", variant: "ghost" })}
        >
          {contact("linkedin")}
        </ExternalLink>
        <ExternalLink
          href={profile.githubUrl}
          className={buttonVariants({ size: "lg", variant: "ghost" })}
        >
          {contact("github")}
        </ExternalLink>
      </div>
    </section>
  )
}
