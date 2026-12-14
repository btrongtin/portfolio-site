import AxeBuilder from "@axe-core/playwright"
import { expect, test, type Locator, type Page } from "@playwright/test"

import en from "../messages/en.json" with { type: "json" }
import vi from "../messages/vi.json" with { type: "json" }
import { companies } from "../src/content/companies"

const DESKTOP = { width: 1440, height: 900 }
const MOBILE = { width: 390, height: 844 }

const boards = (page: Page) => page.locator("[data-board]")
const sheets = (scope: Page | Locator) => scope.locator("button[data-project]")

const escapeRegExp = (text: string) =>
  text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")

const dialogOf = (page: Page) => page.getByRole("dialog")

/** The open dialog, once its opening transition has finished. */
async function openDialog(page: Page, sheet: Locator) {
  await sheet.click()
  const dialog = dialogOf(page)
  await expect(dialog).toBeVisible()
  await expect(dialog).toHaveCSS("opacity", "1")
  return dialog
}

const top = async (locator: Locator) => (await locator.boundingBox())!

const animationCount = (sheet: Locator) =>
  sheet
    .locator(".paper-sway")
    .evaluate((element) => element.getAnimations().length)

const isHovered = (sheet: Locator) =>
  sheet.evaluate((element) => element.matches(":hover"))

/** How many different left edges the sheets of one board have. */
const columns = (board: Locator) =>
  board
    .locator("li")
    .filter({ has: board.page().locator("button[data-project]") })
    .evaluateAll(
      (items) =>
        new Set(
          items.map((item) => Math.round(item.getBoundingClientRect().left))
        ).size
    )

for (const [name, size, columnCount] of [
  ["desktop", DESKTOP, 3],
  ["mobile", MOBILE, 1],
] as const) {
  test.describe(name, () => {
    test.use({ viewport: size })

    test.beforeEach(async ({ page }) => {
      await page.goto("/vi")
      await page.evaluate(() => document.fonts.ready)
    })

    test("three company boards", async ({ page }) => {
      await expect(boards(page)).toHaveCount(3)
      for (const [i, company] of companies.entries()) {
        const board = boards(page).nth(i)
        await expect(board.locator(`#${company.id}`)).toHaveCount(1)
        await expect(board).toHaveAttribute("data-route", "card")
      }
    })

    test("boards are opaque", async ({ page }) => {
      await expect(boards(page)).toHaveCount(3)
      expect(
        await boards(page).evaluateAll((elements) =>
          elements.map((element) => getComputedStyle(element).backdropFilter)
        )
      ).toEqual(["none", "none", "none"])
    })

    test("impact lines show up to five lines", async ({ page }) => {
      const impacts = boards(page).locator("button[data-project] p")
      await expect(impacts).toHaveCount(9)
      for (const impact of await impacts.all()) {
        await expect(impact).toHaveCSS("-webkit-line-clamp", "5")
      }
    })

    test("each project is a sheet", async ({ page }) => {
      for (const [i, company] of companies.entries()) {
        const items = sheets(boards(page).nth(i))
        await expect(items).toHaveCount(3)
        for (const [j, project] of company.projects.entries()) {
          const sheet = items.nth(j)
          await expect(sheet).toHaveAttribute("data-project", project.id)
          await expect(sheet).toContainText(project.name.vi)
          await expect(sheet).toContainText(project.impact.vi)
          await expect(sheet).toContainText(vi.project.illustration)
          await expect(sheet).toHaveAccessibleName(
            new RegExp(`^${escapeRegExp(project.name.vi)}`)
          )
        }
      }
    })

    test("sheets without art show a placeholder", async ({ page }) => {
      for (const id of ["saola-labs", "vietnam-silicon"]) {
        const items = sheets(page.locator(`#${id}`))
        await expect(items).toHaveCount(3)
        for (const sheet of await items.all()) {
          await expect(sheet.locator("img")).toHaveCount(0)
          await expect(
            sheet.locator("[data-illustration-placeholder]")
          ).toHaveCount(1)
        }
      }
    })

    test("sheet columns follow the board width", async ({ page }) => {
      await expect(boards(page)).toHaveCount(3)
      for (const board of await boards(page).all()) {
        expect(await columns(board)).toBe(columnCount)
      }
    })

    test("no console errors", async ({ page }) => {
      const errors: string[] = []
      page.on("console", (message) => {
        if (message.type() === "error") errors.push(message.text())
      })
      page.on("pageerror", (error) => errors.push(error.message))
      await page.reload()
      await expect(sheets(page)).toHaveCount(9)
      for (let ratio = 0; ratio <= 1; ratio += 0.1) {
        await page.evaluate(async (value) => {
          const max = document.documentElement.scrollHeight - window.innerHeight
          window.scrollTo({ top: value * max, behavior: "instant" })
          await new Promise((done) => requestAnimationFrame(done))
        }, ratio)
      }
      expect(errors).toEqual([])
    })
  })
}

test.describe("sheet motion", () => {
  test.use({ viewport: DESKTOP })

  test("sheet wobbles on hover", async ({ page }) => {
    await page.goto("/vi")
    const sheet = sheets(page).first()
    await sheet.hover()
    await expect.poll(() => animationCount(sheet)).toBeGreaterThan(0)
  })

  test("no wobble with reduced motion", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" })
    await page.goto("/vi")
    const sheet = sheets(page).first()
    await sheet.hover()
    await expect.poll(() => isHovered(sheet)).toBe(true)
    expect(await animationCount(sheet)).toBe(0)
  })

  test("keyboard focus: project order, a ring, no wobble", async ({ page }) => {
    await page.goto("/vi")
    const items = sheets(page.locator("#geocomply"))
    await items.first().focus()
    for (const [j, project] of companies[0].projects.entries()) {
      if (j > 0) await page.keyboard.press("Tab")
      const sheet = items.nth(j)
      await expect(sheet).toBeFocused()
      await expect(sheet).toHaveAttribute("data-project", project.id)
      await expect(sheet).toHaveCSS("outline-style", "solid")
      expect(await animationCount(sheet)).toBe(0)
    }
  })
})

test.describe("sheet on touch", () => {
  test.use({ hasTouch: true, isMobile: true, viewport: MOBILE })

  test("no wobble on touch", async ({ page }) => {
    await page.goto("/vi")
    // The wobble is gated on this query, so it must not match on touch.
    expect(
      await page.evaluate(
        () => matchMedia("(hover: hover) and (pointer: fine)").matches
      )
    ).toBe(false)
    const sheet = sheets(page).first()
    await sheet.tap()
    expect(await animationCount(sheet)).toBe(0)
  })

  test("tap opens on touch", async ({ page }) => {
    await page.goto("/vi")
    await sheets(page).first().tap()
    await expect(dialogOf(page)).toBeVisible()
  })
})

const geocomply = companies[0]
const [firstProject, secondProject, thirdProject] = geocomply.projects

test.describe("project dialog", () => {
  test.use({ viewport: DESKTOP })

  const geocomplySheets = (page: Page) => sheets(page.locator("#geocomply"))
  const sheetOf = (page: Page, id: string) =>
    page.locator(`button[data-project="${id}"]`)

  test.beforeEach(async ({ page }) => {
    await page.goto("/vi")
    await page.evaluate(() => document.fonts.ready)
  })

  test("opens with mouse", async ({ page }) => {
    const dialog = await openDialog(page, sheetOf(page, firstProject.id))
    await expect(dialog.getByRole("heading")).toHaveText(firstProject.name.vi)
    await expect(dialog).toHaveAccessibleName(firstProject.name.vi)
    for (const text of [
      vi.project.impact,
      vi.project.contribution,
      vi.project.illustration,
      firstProject.summary.vi,
      firstProject.impact.vi,
      firstProject.contribution.vi,
      "Geocomply, 05/2022 – 06/2024",
    ]) {
      await expect(dialog.getByText(text, { exact: true })).toBeVisible()
    }
    await expect(dialog.getByRole("listitem").first()).toHaveText(
      firstProject.stack[0]
    )
    // Two columns: the picture sits to the left of the words.
    const picture = await top(dialog.locator("[data-detail-picture]"))
    const title = await top(dialog.getByRole("heading"))
    expect(picture.x + picture.width).toBeLessThanOrEqual(title.x)
  })

  test("opens with keyboard", async ({ page }) => {
    const sheet = geocomplySheets(page).nth(1)
    const dialog = dialogOf(page)
    for (const key of ["Enter", "Space"]) {
      await sheet.focus()
      await page.keyboard.press(key)
      await expect(dialog.getByRole("heading")).toHaveText(
        secondProject.name.vi
      )
      await page.keyboard.press("Escape")
      await expect(dialog).toBeHidden()
      await expect(sheet).toBeFocused()
    }
  })

  test("previous and next", async ({ page }) => {
    const dialog = await openDialog(page, sheetOf(page, firstProject.id))
    const previous = dialog.getByRole("button", { name: vi.project.previous })
    const next = dialog.getByRole("button", { name: vi.project.next })
    await expect(previous).toBeDisabled()
    await expect(dialog).toContainText("1 / 3")
    await next.click()
    await expect(next).toBeFocused()
    await expect(dialog).toContainText("2 / 3")
    await next.click()
    await expect(dialog).toContainText("3 / 3")
    await expect(dialog.getByRole("heading")).toHaveText(thirdProject.name.vi)
    await expect(next).toBeDisabled()
    await expect(previous).toBeFocused()
    await previous.click()
    await previous.click()
    await expect(dialog).toContainText("1 / 3")
    await expect(next).toBeFocused()
  })

  test("focus returns to the shown sheet", async ({ page }) => {
    for (const close of [
      () => page.keyboard.press("Escape"),
      () =>
        dialogOf(page).getByRole("button", { name: vi.project.close }).click(),
      () => page.mouse.click(8, 450),
    ]) {
      const dialog = await openDialog(page, sheetOf(page, firstProject.id))
      await dialog.getByRole("button", { name: vi.project.next }).click()
      await close()
      await expect(dialog).toBeHidden()
      await expect(sheetOf(page, secondProject.id)).toBeFocused()
    }
  })

  test("order inside the dialog", async ({ page }) => {
    const dialog = await openDialog(page, sheetOf(page, firstProject.id))
    const inOrder = await dialog.evaluate(
      (root, texts) => {
        const find = (text: string) =>
          [...root.querySelectorAll("*")].find(
            (element) =>
              element.children.length === 0 && element.textContent === text
          )!
        const found = texts.map(find)
        return found
          .slice(1)
          .every(
            (element, i) =>
              found[i].compareDocumentPosition(element) &
              Node.DOCUMENT_POSITION_FOLLOWING
          )
      },
      [
        firstProject.name.vi,
        vi.project.impact,
        firstProject.summary.vi,
        vi.project.contribution,
        firstProject.stack[0],
      ]
    )
    expect(inOrder).toBe(true)
  })

  test("theme switch keeps the dialog", async ({ page }) => {
    await page.evaluate(() => document.documentElement.classList.remove("dark"))
    const dialog = await openDialog(page, sheetOf(page, firstProject.id))
    const background = () =>
      dialog.evaluate((element) => getComputedStyle(element).backgroundColor)
    const day = await background()
    // The modal blocks the header button, so switch the class directly.
    await page.evaluate(() => document.documentElement.classList.add("dark"))
    await expect(dialog).toBeVisible()
    expect(await background()).not.toBe(day)
  })

  test("narrow viewport", async ({ page }) => {
    const dialog = await openDialog(page, sheetOf(page, firstProject.id))
    await page.setViewportSize({ width: 320, height: 640 })
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth
      )
    ).toBe(true)
    const box = await top(dialog)
    expect(box.x).toBeGreaterThanOrEqual(0)
    expect(box.x + box.width).toBeLessThanOrEqual(320)
    expect(box.y).toBeGreaterThanOrEqual(0)
    expect(box.y + box.height).toBeLessThanOrEqual(640)
    const picture = await top(dialog.locator("[data-detail-picture]"))
    const title = await top(dialog.getByRole("heading"))
    expect(picture.y + picture.height).toBeLessThanOrEqual(title.y)
    // Previous and next stay on screen without scrolling.
    await expect(
      dialog.getByRole("button", { name: vi.project.next })
    ).toBeInViewport({ ratio: 1 })
    const close = dialog.getByRole("button", { name: vi.project.close })
    await expect(close).toBeInViewport({ ratio: 1 })
    await close.click()
    await expect(dialog).toBeHidden()
  })

  test("opens with a transition", async ({ page }) => {
    const dialog = await openDialog(page, sheetOf(page, firstProject.id))
    await expect(dialog).toHaveCSS("transition-property", "opacity, transform")
    await expect(dialog).toHaveCSS("transition-duration", "0.25s, 0.25s")
  })

  test("reduced motion opens instantly", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" })
    const dialog = await openDialog(page, sheetOf(page, firstProject.id))
    for (const element of [dialog, page.locator(".dialog-scrim:visible")]) {
      expect(
        await element.evaluate((node) => node.getAnimations().length)
      ).toBe(0)
      await expect(element).toHaveCSS("transition-duration", "0s")
    }
  })
})

test.describe("dialog code", () => {
  test.use({ viewport: DESKTOP })

  const CHUNKS = "**/_next/static/chunks/**/*.js"

  /** Loads the page and waits until it stops asking for scripts. */
  async function ready(page: Page) {
    await page.goto("/vi", { waitUntil: "networkidle" })
    await page.evaluate(() => document.fonts.ready)
  }

  test("is not requested before the first interaction", async ({ page }) => {
    const bodies: Promise<string>[] = []
    page.on("response", (response) => {
      if (response.url().endsWith(".js")) bodies.push(response.text())
    })
    /** A class name only the dialog component carries. */
    const hasDialogCode = async () =>
      (await Promise.all(bodies)).some((body) => body.includes("dialog-sheet"))
    await ready(page)
    await page.evaluate(() =>
      window.scrollTo({
        top: document.documentElement.scrollHeight,
        behavior: "instant",
      })
    )
    await page.waitForLoadState("networkidle")
    expect(bodies.length).toBeGreaterThan(0)
    expect(await hasDialogCode()).toBe(false)
    await openDialog(page, sheets(page).first())
    expect(await hasDialogCode()).toBe(true)
  })

  for (const input of ["click", "Enter"]) {
    test(`first ${input} opens it once the code arrives`, async ({ page }) => {
      await ready(page)
      let release = () => {}
      const gate = new Promise<void>((resolve) => (release = resolve))
      let held = 0
      await page.route(CHUNKS, async (route) => {
        held += 1
        await gate
        await route.continue()
      })
      // Records whether the popup ever had its opening style.
      await page.evaluate(() => {
        new MutationObserver((_, observer) => {
          if (!document.querySelector(".dialog-sheet[data-starting-style]"))
            return
          // Disconnect first: the mark below is a mutation too.
          observer.disconnect()
          document.body.dataset.sawOpening = ""
        }).observe(document.body, {
          subtree: true,
          childList: true,
          attributes: true,
        })
      })
      const sheet = sheets(page).first()
      if (input === "click") await sheet.click()
      else await sheet.press("Enter")
      await expect.poll(() => held).toBeGreaterThan(0)
      await expect(sheet).toHaveAttribute("aria-busy", "true")
      await expect(dialogOf(page)).toHaveCount(0)
      release()
      await expect(dialogOf(page).getByRole("heading")).toHaveText(
        firstProject.name.vi
      )
      await expect(sheet).not.toHaveAttribute("aria-busy", "true")
      await expect(page.locator("body")).toHaveAttribute("data-saw-opening", "")
      // Same initial focus as any later open: the first enabled control.
      await expect(
        dialogOf(page).getByRole("button", { name: vi.project.next })
      ).toBeFocused()
      await page.keyboard.press("Escape")
      await expect(dialogOf(page)).toBeHidden()
      await expect(sheet).toBeFocused()
    })
  }

  for (const [name, company, position] of [
    ["another board", 1, 0],
    ["the same board", 0, 1],
  ] as const) {
    test(`one dialog after a second click on ${name}`, async ({ page }) => {
      await ready(page)
      let release = () => {}
      const gate = new Promise<void>((resolve) => (release = resolve))
      let held = 0
      await page.route(CHUNKS, async (route) => {
        held += 1
        await gate
        await route.continue()
      })
      const first = sheets(page).first()
      const second = sheets(boards(page).nth(company)).nth(position)
      await first.click()
      await expect.poll(() => held).toBeGreaterThan(0)
      await second.click()
      release()
      // Not getByRole: a second modal would hide the first one from that query.
      const popups = page.locator('[role="dialog"]')
      await expect(popups.first()).toHaveCSS("opacity", "1")
      await expect(popups).toHaveCount(1)
      await expect(popups.getByRole("heading")).toHaveText(
        companies[company].projects[position].name.vi
      )
      await expect(page.locator("button[data-project][aria-busy]")).toHaveCount(
        0
      )
      await page.keyboard.press("Escape")
      await expect(popups).toHaveCount(0)
      await expect(second).toBeFocused()
    })
  }

  test("a failed load leaves the page working and retries", async ({
    page,
  }) => {
    const errors: string[] = []
    page.on("pageerror", (error) => errors.push(error.message))
    page.on("console", (message) => {
      // The browser reports the aborted request itself; that one is expected.
      if (
        message.type() === "error" &&
        !message.text().startsWith("Failed to load resource")
      )
        errors.push(message.text())
    })
    await ready(page)
    let failed = 0
    await page.route(CHUNKS, (route) => {
      failed += 1
      return route.abort()
    })
    const sheet = sheets(page).first()
    await sheet.click()
    // Turbopack itself retries once before it gives up.
    await expect.poll(() => failed).toBeGreaterThanOrEqual(2)
    await expect(sheet).not.toHaveAttribute("aria-busy", "true")
    await expect(dialogOf(page)).toHaveCount(0)
    await expect(page).toHaveURL(/\/vi$/)

    await page.unroute(CHUNKS)
    await sheet.click()
    await expect(dialogOf(page).getByRole("heading")).toHaveText(
      firstProject.name.vi
    )
    expect(errors).toEqual([])
  })
})

test.describe("axe with the dialog open", () => {
  for (const theme of ["day", "night"]) {
    for (const locale of ["vi", "en"]) {
      test(`${locale} ${theme}`, async ({ page }) => {
        await page.addInitScript(
          (value) => localStorage.setItem("theme", value),
          theme
        )
        await page.goto(`/${locale}`)
        const dialog = await openDialog(page, sheets(page).first())
        await expect(
          dialog.getByRole("button", {
            name: (locale === "vi" ? vi : en).project.close,
          })
        ).toBeVisible()
        const { violations } = await new AxeBuilder({ page })
          .withTags(["wcag2a", "wcag2aa"])
          .analyze()
        expect(violations).toEqual([])
      })
    }
  }
})
