import { useId, type Ref } from "react"

import type { ProjectView } from "@/lib/project-view"

import { ProjectPicture } from "./project-picture"

/** One project as a sheet of paper pinned to the board. */
export function ProjectSheet({
  project,
  onOpen,
  busy,
  ref,
}: {
  project: ProjectView
  onOpen: () => void
  /** The dialog for this sheet is still downloading. */
  busy?: boolean
  ref?: Ref<HTMLButtonElement>
}) {
  const id = useId()
  const nameId = `${id}-name`
  const impactId = `${id}-impact`
  const labelId = `${id}-label`

  return (
    // The picture comes first on screen, so the name is pointed at explicitly.
    <button
      ref={ref}
      type="button"
      data-project={project.id}
      aria-labelledby={nameId}
      aria-describedby={`${impactId} ${labelId}`}
      aria-busy={busy || undefined}
      className="paper-sheet"
      onClick={onOpen}
    >
      <span className="paper-sway">
        <ProjectPicture
          illustration={project.illustration}
          sizes="(min-width: 48rem) 14rem, 90vw"
          labelId={labelId}
        />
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
