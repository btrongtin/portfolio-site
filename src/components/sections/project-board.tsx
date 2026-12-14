"use client"

import { useTranslations } from "next-intl"
import { useId, useRef, useState } from "react"

import { stepProject } from "@/lib/project-nav"
import type { ProjectView } from "@/lib/project-view"
import { retryable } from "@/lib/retryable"

import { ProjectSheet } from "./project-sheet"

// Kept out of the first load (D31): most visitors read the sheets only.
const loadDialog = retryable(() => import("./project-dialog"))
type ProjectDialog = Awaited<ReturnType<typeof loadDialog>>["ProjectDialog"]
// Boards share that download, and only the newest request may open a dialog.
let latestRequest = 0

/** The sheets of one company's board, and the one dialog they share. */
export function ProjectBoard({
  companyName,
  period,
  projects,
}: {
  companyName: string
  period: string
  projects: ProjectView[]
}) {
  const t = useTranslations("company")
  const tProject = useTranslations("project")
  const labelId = useId()
  // The index outlives `open`, so the closing dialog keeps its content.
  const [open, setOpen] = useState(false)
  const [index, setIndex] = useState(0)
  const sheetsRef = useRef<(HTMLButtonElement | null)[]>([])
  // Stays mounted once loaded, so closing still transitions and moves focus.
  const [Dialog, setDialog] = useState<ProjectDialog | null>(null)

  function openProject(i: number) {
    setIndex(i)
    setOpen(true)
    const request = ++latestRequest
    if (Dialog) return
    loadDialog().then(
      (module) => {
        setDialog(() => module.ProjectDialog)
        // False closes a board that another click has overtaken.
        setOpen(request === latestRequest)
      },
      // Give up quietly. After going offline the next click tries again; after
      // a redeploy (no Skew Protection) the old chunk 404s until a reload.
      () => setOpen(false)
    )
  }

  return (
    <div className="project-board">
      <p id={labelId} className="sr-only">
        {t("projects")}
      </p>
      <ul aria-labelledby={labelId} className="project-sheets">
        {projects.map((project, i) => (
          <li key={project.id}>
            <ProjectSheet
              ref={(element) => {
                sheetsRef.current[i] = element
              }}
              project={project}
              busy={open && !Dialog && index === i}
              onOpen={() => openProject(i)}
            />
          </li>
        ))}
      </ul>
      {Dialog && (
        <Dialog
          open={open}
          onOpenChange={setOpen}
          closeLabel={tProject("close")}
          // Back to the sheet of the project on show, not the one clicked.
          finalFocus={() => sheetsRef.current[index]}
          project={projects[index]}
          companyName={companyName}
          period={period}
          index={index}
          total={projects.length}
          onStep={(delta) =>
            setIndex((current) => stepProject(current, delta, projects.length))
          }
        />
      )}
    </div>
  )
}
