import Image from "next/image"
import { useTranslations } from "next-intl"
import { useId } from "react"

import type { ProjectView } from "./project-board"

/** One project as a sheet of paper pinned to the board. */
export function ProjectSheet({
  project,
  onOpen,
}: {
  project: ProjectView
  onOpen: () => void
}) {
  const t = useTranslations("project")
  const id = useId()
  const nameId = `${id}-name`
  const impactId = `${id}-impact`
  const labelId = `${id}-label`

  return (
    // The picture comes first on screen, so the name is pointed at explicitly.
    <button
      type="button"
      data-project={project.id}
      aria-labelledby={nameId}
      aria-describedby={`${impactId} ${labelId}`}
      className="paper-sheet"
      onClick={onOpen}
    >
      <span className="paper-sway">
        <span className="relative block">
          {project.illustration ? (
            <Image
              src={project.illustration}
              alt=""
              sizes="(min-width: 48rem) 14rem, 90vw"
              className="aspect-4/3 w-full object-cover"
            />
          ) : (
            <span
              data-illustration-placeholder=""
              className="illustration-placeholder block aspect-4/3"
            />
          )}
          <span
            id={labelId}
            className="absolute bottom-1 left-1 rounded-sm bg-paper px-1.5 text-xs text-paper-foreground"
          >
            {t("illustration")}
          </span>
        </span>
        <h3 id={nameId} className="font-semibold text-balance wrap-break-word">
          {project.name}
        </h3>
        <p
          id={impactId}
          className="line-clamp-3 text-sm wrap-break-word text-muted-foreground"
        >
          {project.impact}
        </p>
      </span>
    </button>
  )
}
