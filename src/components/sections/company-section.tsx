import { useLocale, useTranslations } from "next-intl"

import type { Company, Locale } from "@/content/types"
import { formatPeriod } from "@/lib/format"

import { ProjectBoard, type ProjectView } from "./project-board"
import { StackBadges } from "./stack-badges"

export function CompanySection({ company }: { company: Company }) {
  const t = useTranslations("company")
  const locale = useLocale() as Locale
  const titleId = `${company.id}-title`
  const period = formatPeriod(company.start, company.end, t("present"))
  const projects: ProjectView[] = company.projects.map((project) => ({
    id: project.id,
    name: project.name[locale],
    summary: project.summary[locale],
    contribution: project.contribution[locale],
    impact: project.impact[locale],
    stack: project.stack,
    illustration:
      project.visibility === "private" ? project.illustration : undefined,
  }))

  return (
    <section
      id={company.id}
      aria-labelledby={titleId}
      className="flex flex-col gap-6"
    >
      <div className="board-paper flex flex-col gap-4">
        <h2
          id={titleId}
          className="text-2xl font-semibold wrap-break-word md:text-3xl"
        >
          {company.name}
        </h2>
        <dl className="flex flex-wrap gap-x-8 gap-y-3">
          <div>
            <dt className="text-sm text-muted-foreground">{t("role")}</dt>
            <dd className="font-medium">{company.role[locale]}</dd>
          </div>
          <div>
            <dt className="text-sm text-muted-foreground">{t("period")}</dt>
            <dd className="font-medium">{period}</dd>
          </div>
          <div className="w-full min-w-0">
            <dt className="mb-1 text-sm text-muted-foreground">{t("stack")}</dt>
            <dd>
              <StackBadges stack={company.stack} />
            </dd>
          </div>
        </dl>
      </div>
      <ProjectBoard
        companyName={company.name}
        period={period}
        projects={projects}
      />
    </section>
  )
}
