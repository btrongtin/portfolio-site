import { describe, expect, it } from "vitest"

import type { Project } from "@/content/types"

import { toProjectView } from "./project-view"

const localized = (value: string) => ({
  vi: `${value} vi`,
  en: `${value} en`,
})

const base = {
  id: "demo",
  name: localized("name"),
  summary: localized("summary"),
  contribution: localized("contribution"),
  impact: localized("impact"),
  stack: ["React"],
  isMock: true,
}

const picture = { src: "/demo.png", width: 4, height: 3 }

describe("toProjectView", () => {
  it("keeps the copy of one language", () => {
    const project: Project = { ...base, visibility: "private" }
    expect(toProjectView(project, "en")).toMatchObject({
      id: "demo",
      name: "name en",
      summary: "summary en",
      contribution: "contribution en",
      impact: "impact en",
      stack: ["React"],
    })
  })

  it("gives a public project its link and no illustration", () => {
    const view = toProjectView(
      { ...base, visibility: "public", url: "https://example.com" },
      "vi"
    )
    expect(view.url).toBe("https://example.com")
    expect(view.illustration).toBeUndefined()
  })

  it("gives a private project its illustration and no link", () => {
    const view = toProjectView(
      { ...base, visibility: "private", illustration: picture },
      "vi"
    )
    expect(view.illustration).toBe(picture)
    expect(view.url).toBeUndefined()
  })
})
