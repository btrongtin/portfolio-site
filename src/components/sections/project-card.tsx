import { useLocale, useTranslations } from "next-intl"

import { ExternalLink } from "@/components/layout/external-link"
import { buttonVariants } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import type { Locale, Project } from "@/content/types"

import { StackBadges } from "./stack-badges"

export function ProjectCard({ project }: { project: Project }) {
  const t = useTranslations("project")
  const locale = useLocale() as Locale

  return (
    <Card
      data-project-visibility={project.visibility}
      className="h-full pt-0 text-base wrap-break-word"
    >
      {project.visibility === "private" && (
        <div
          aria-hidden="true"
          className="flex aspect-video items-center justify-center bg-muted text-sm text-muted-foreground"
        >
          {t("illustration")}
        </div>
      )}
      <CardContent className="flex flex-1 flex-col gap-4 pt-0">
        <div className="flex flex-col gap-2">
          <h3 className="text-lg font-semibold text-balance">
            {project.name[locale]}
          </h3>
          <p className="text-muted-foreground">{project.summary[locale]}</p>
        </div>
        <div>
          <p className="text-sm text-muted-foreground">{t("contribution")}</p>
          <p>{project.contribution[locale]}</p>
        </div>
        <div>
          <p className="text-sm font-semibold text-primary">{t("impact")}</p>
          <p className="text-lg font-semibold">{project.impact[locale]}</p>
        </div>
        <div className="mt-auto flex flex-col items-start gap-3">
          <StackBadges stack={project.stack} />
          {project.visibility === "public" && (
            <ExternalLink
              href={project.url}
              className={buttonVariants({ variant: "outline" })}
            >
              {t("view")}
            </ExternalLink>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
