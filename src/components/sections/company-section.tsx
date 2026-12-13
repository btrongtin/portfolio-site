import { useLocale, useTranslations } from "next-intl"

import type { Company, Locale } from "@/content/types"
import { formatPeriod } from "@/lib/format"

import { ProjectCard } from "./project-card"
import { StackBadges } from "./stack-badges"

export function CompanySection({ company }: { company: Company }) {
  const t = useTranslations("company")
  const locale = useLocale() as Locale
  const titleId = `${company.id}-title`
  const projectsId = `${company.id}-projects`

  return (
    <section
      id={company.id}
      aria-labelledby={titleId}
      className="flex flex-col gap-6"
    >
      <h2
        id={titleId}
        className="text-2xl font-semibold wrap-break-word md:text-3xl"
      >
        {company.name}
      </h2>
      <dl className="grid gap-x-12 gap-y-4 sm:grid-cols-[auto_auto_minmax(0,1fr)]">
        <div>
          <dt className="text-sm text-muted-foreground">{t("role")}</dt>
          <dd className="font-medium">{company.role[locale]}</dd>
        </div>
        <div>
          <dt className="text-sm text-muted-foreground">{t("period")}</dt>
          <dd className="font-medium">
            {formatPeriod(company.start, company.end, t("present"))}
          </dd>
        </div>
        <div className="min-w-0">
          <dt className="mb-1 text-sm text-muted-foreground">{t("stack")}</dt>
          <dd>
            <StackBadges stack={company.stack} />
          </dd>
        </div>
      </dl>
      <div className="flex flex-col gap-3">
        <p id={projectsId} className="text-sm text-muted-foreground">
          {t("projects")}
        </p>
        <ul
          aria-labelledby={projectsId}
          className="grid gap-4 md:grid-cols-2 xl:grid-cols-3"
        >
          {company.projects.map((project) => (
            <li key={project.id} className="min-w-0">
              <ProjectCard project={project} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
