import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react"
import { useTranslations } from "next-intl"
import { useRef } from "react"
import { flushSync } from "react-dom"

import { ExternalLink } from "@/components/layout/external-link"
import { Button, buttonVariants } from "@/components/ui/button"
import { DialogDescription, DialogTitle } from "@/components/ui/dialog"
import { navState } from "@/lib/project-nav"
import type { ProjectView } from "@/lib/project-view"

import { ProjectPicture } from "./project-picture"
import { StackBadges } from "./stack-badges"

/** What the dialog shows for one project, with the way to its neighbours. */
export function ProjectDetail({
  project,
  companyName,
  period,
  index,
  total,
  onStep,
}: {
  project: ProjectView
  companyName: string
  period: string
  index: number
  total: number
  onStep: (delta: -1 | 1) => void
}) {
  const t = useTranslations("project")
  const scrollRef = useRef<HTMLDivElement>(null)
  const previousRef = useRef<HTMLButtonElement>(null)
  const nextRef = useRef<HTMLButtonElement>(null)
  const { canPrev, canNext } = navState(index, total)

  function step(delta: -1 | 1) {
    // Render first: whether the pressed button survives is only known then.
    flushSync(() => onStep(delta))
    scrollRef.current?.scrollTo({ top: 0 })
    const [pressed, other] =
      delta === -1 ? [previousRef, nextRef] : [nextRef, previousRef]
    if (pressed.current?.disabled) other.current?.focus()
  }

  return (
    <div ref={scrollRef} className="dialog-scroll">
      <div className="dialog-columns">
        <div data-detail-picture="" className="min-w-0">
          <ProjectPicture
            illustration={project.illustration}
            sizes="(min-width: 48rem) 22rem, 90vw"
          />
        </div>
        <div className="flex min-w-0 flex-col gap-3 wrap-break-word">
          <div>
            <p className="dialog-meta text-sm text-muted-foreground">
              {companyName}, {period}
            </p>
            <DialogTitle className="text-2xl leading-tight font-semibold text-balance">
              {project.name}
            </DialogTitle>
          </div>
          <div className="border-l-4 border-primary bg-muted px-3 py-2">
            <p className="text-sm font-semibold">{t("impact")}</p>
            <p className="font-semibold">{project.impact}</p>
          </div>
          <DialogDescription className="leading-relaxed">
            {project.summary}
          </DialogDescription>
          <div>
            <p className="text-sm text-muted-foreground">{t("contribution")}</p>
            <p className="leading-relaxed">{project.contribution}</p>
          </div>
          <StackBadges stack={project.stack} />
          {project.url && (
            <ExternalLink
              href={project.url}
              className={buttonVariants({
                variant: "secondary",
                className: "self-start",
              })}
            >
              {t("view")}
            </ExternalLink>
          )}
        </div>
      </div>
      <div className="dialog-nav">
        <Button
          ref={previousRef}
          variant="ghost"
          size="lg"
          disabled={!canPrev}
          onClick={() => step(-1)}
        >
          <ChevronLeftIcon data-icon="inline-start" aria-hidden="true" />
          {t("previous")}
        </Button>
        <p
          aria-live="polite"
          aria-atomic="true"
          className="text-sm text-muted-foreground tabular-nums"
        >
          {t("position", { current: index + 1, total })}
          {/* Read out with the position after a step; focus does not move. */}
          <span className="sr-only">, {project.name}</span>
        </p>
        <Button
          ref={nextRef}
          variant="ghost"
          size="lg"
          disabled={!canNext}
          onClick={() => step(1)}
        >
          {t("next")}
          <ChevronRightIcon data-icon="inline-end" aria-hidden="true" />
        </Button>
      </div>
    </div>
  )
}
