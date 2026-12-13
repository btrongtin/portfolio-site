import { useTranslations } from "next-intl"

import { ExternalLink } from "@/components/layout/external-link"
import { buttonVariants } from "@/components/ui/button"
import { profile } from "@/content/profile"

export function ContactSection() {
  const t = useTranslations("contact")
  const footer = useTranslations("footer")

  return (
    <footer className="mx-auto w-full max-w-content px-frame pt-24 pb-frame">
      <section
        id="contact"
        aria-labelledby="contact-title"
        className="flex flex-col items-start gap-4"
      >
        <h2 id="contact-title" className="text-2xl font-semibold md:text-3xl">
          {t("title")}
        </h2>
        <p className="max-w-prose text-muted-foreground">{t("body")}</p>
        <p className="max-w-full wrap-anywhere">
          <span className="text-muted-foreground">{t("email")}: </span>
          <a
            href={`mailto:${profile.email}`}
            className="font-semibold underline underline-offset-4"
          >
            {profile.email}
          </a>
        </p>
        <div className="flex flex-wrap gap-3">
          <ExternalLink
            href={profile.githubUrl}
            className={buttonVariants({ size: "lg", variant: "outline" })}
          >
            {t("github")}
          </ExternalLink>
          <ExternalLink
            href={profile.linkedinUrl}
            className={buttonVariants({ size: "lg", variant: "outline" })}
          >
            {t("linkedin")}
          </ExternalLink>
        </div>
      </section>
      <p className="mt-12 text-sm text-muted-foreground">
        {footer("copyright", { year: new Date().getFullYear() })}
      </p>
    </footer>
  )
}
