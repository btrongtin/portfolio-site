import type { StaticImageData } from "next/image"

export const locales = ["vi", "en"] as const
export type Locale = (typeof locales)[number]
export type Localized = Record<Locale, string>

/** 'YYYY-MM' */
export type YearMonth = `${number}-${number}`

type ProjectBase = {
  id: string
  name: Localized
  summary: Localized
  contribution: Localized
  impact: Localized
  stack: string[]
  isMock: boolean
}

export type PublicProject = ProjectBase & { visibility: "public"; url: string }

export type PrivateProject = ProjectBase & {
  visibility: "private"
  illustration?: StaticImageData
}

export type Project = PublicProject | PrivateProject

export type MapSlot = "bottom-left" | "bottom-right" | "top-right"

export type CompanyId = "geocomply" | "saola-labs" | "vietnam-silicon"

export type Company = {
  /** Also the anchor id of the company section. */
  id: CompanyId
  name: string
  role: Localized
  start: YearMonth
  /** null = current job */
  end: YearMonth | null
  stack: string[]
  mapSlot: MapSlot
  projects: Project[]
  isMock: boolean
}

export type Profile = {
  displayName: "Tín"
  yearsOfExperience: number
  cvUrl: Localized
  email: string
  githubUrl: string
  linkedinUrl: string
}
