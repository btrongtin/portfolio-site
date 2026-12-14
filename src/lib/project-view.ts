import type { StaticImageData } from "next/image"

import type { Locale, Project } from "@/content/types"

/** A project with its copy already in the page's language. */
export type ProjectView = {
  id: string
  name: string
  summary: string
  contribution: string
  impact: string
  stack: string[]
  /** Public projects only. */
  url?: string
  /** Private projects only: a concept picture, never the real UI (NDA). */
  illustration?: StaticImageData
}

export function toProjectView(project: Project, locale: Locale): ProjectView {
  return {
    id: project.id,
    name: project.name[locale],
    summary: project.summary[locale],
    contribution: project.contribution[locale],
    impact: project.impact[locale],
    stack: project.stack,
    ...(project.visibility === "public"
      ? { url: project.url }
      : { illustration: project.illustration }),
  }
}
