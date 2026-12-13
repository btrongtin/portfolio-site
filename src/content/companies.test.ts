import { describe, expect, it } from "vitest"

import { companies } from "./companies"
import { profile } from "./profile"
import { locales, type Localized } from "./types"

const projects = companies.flatMap((company) => company.projects)

describe("companies", () => {
  it("ids are unique", () => {
    expect(new Set(companies.map((c) => c.id)).size).toBe(3)
  })

  it("map slots are unique", () => {
    expect(new Set(companies.map((c) => c.mapSlot)).size).toBe(3)
  })

  it("sorted by start ascending", () => {
    for (let i = 1; i < companies.length; i++) {
      expect(companies[i - 1].start < companies[i].start).toBe(true)
    }
  })

  it("matches spec periods", () => {
    expect(
      companies.map(({ id, start, end, mapSlot }) => [id, start, end, mapSlot])
    ).toEqual([
      ["geocomply", "2022-05", "2024-06", "bottom-left"],
      ["saola-labs", "2024-07", "2025-03", "bottom-right"],
      ["vietnam-silicon", "2025-05", null, "top-right"],
    ])
  })

  it("2–4 projects each", () => {
    for (const company of companies) {
      expect(company.projects.length).toBeGreaterThanOrEqual(2)
      expect(company.projects.length).toBeLessThanOrEqual(4)
    }
  })

  it("project ids unique across all companies", () => {
    expect(new Set(projects.map((p) => p.id)).size).toBe(projects.length)
  })

  it("public projects have https url", () => {
    for (const project of projects) {
      if (project.visibility === "public") {
        expect(project.url.startsWith("https://")).toBe(true)
      }
    }
  })

  it("no empty localized strings", () => {
    const localized: Localized[] = [
      ...companies.map((c) => c.role),
      ...projects.flatMap((p) => [p.name, p.summary, p.contribution, p.impact]),
    ]
    for (const value of localized) {
      for (const locale of locales) {
        expect(value[locale].trim().length).toBeGreaterThan(0)
      }
    }
  })
})

describe("profile", () => {
  it("shows the display name and years of experience", () => {
    expect(profile.displayName).toBe("Tín")
    expect(profile.yearsOfExperience).toBe(4)
  })
})
