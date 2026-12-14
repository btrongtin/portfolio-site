"use client"

import type { StaticImageData } from "next/image"
import { useTranslations } from "next-intl"
import { useId } from "react"

import { ProjectSheet } from "./project-sheet"

/** A project with its copy already in the page's language. */
export type ProjectView = {
  id: string
  name: string
  summary: string
  contribution: string
  impact: string
  stack: string[]
  illustration?: StaticImageData
}

/** The sheets of one company's board. */
export function ProjectBoard({
  projects,
}: {
  companyName: string
  period: string
  projects: ProjectView[]
}) {
  const t = useTranslations("company")
  const labelId = useId()

  return (
    <div className="project-board">
      <p id={labelId} className="sr-only">
        {t("projects")}
      </p>
      <ul aria-labelledby={labelId} className="project-sheets">
        {projects.map((project) => (
          <li key={project.id}>
            {/* The detail dialog is wired here next. */}
            <ProjectSheet project={project} onOpen={() => {}} />
          </li>
        ))}
      </ul>
    </div>
  )
}
