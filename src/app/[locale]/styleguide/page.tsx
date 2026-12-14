/*
 * Internal page for checking tokens and components; only built with
 * ENABLE_STYLEGUIDE=1. Its English strings are hardcoded on purpose.
 */
import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { use } from "react"
import { setRequestLocale } from "next-intl/server"

import { NoticeBoard } from "@/components/island/notice-board"
import { ThemeToggle } from "@/components/layout/theme-toggle"
import { CompanySection } from "@/components/sections/company-section"
import { JourneyMap } from "@/components/sections/journey-map"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { companies } from "@/content/companies"
import { routing } from "@/i18n/routing"

export const metadata: Metadata = {
  title: "Styleguide",
  robots: { index: false, follow: false },
}

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }))
}

const COLOR_TOKENS = [
  "background",
  "foreground",
  "card",
  "card-foreground",
  "popover",
  "popover-foreground",
  "primary",
  "primary-foreground",
  "secondary",
  "secondary-foreground",
  "muted",
  "muted-foreground",
  "accent",
  "accent-foreground",
  "destructive",
  "border",
  "input",
  "ring",
  "chart-1",
  "chart-2",
  "chart-3",
  "chart-4",
  "chart-5",
  "sidebar",
  "sidebar-foreground",
  "sidebar-primary",
  "sidebar-primary-foreground",
  "sidebar-accent",
  "sidebar-accent-foreground",
  "sidebar-border",
  "sidebar-ring",
  "glass-bg",
  "glass-bg-fallback",
  "glass-border",
  "header-bg",
  "header-bg-fallback",
  "sea",
  "sea-foam",
  "coast",
  "zone-beach",
  "zone-park",
  "zone-market",
  "zone-fun",
  "zone-city",
  "zone-build",
  "zone-home",
  "road-surface",
  "road-edge",
  "road-line",
  "lamp",
  "lamp-glow",
  "window-light",
  "decor-tree",
  "decor-building",
  "vignette-placeholder",
  "smoke",
  "bike-body",
  "bike-tire",
  "bike-rider",
  "bike-skin",
  "board-wood",
  "board-wood-edge",
  "board-roof",
  "board-leg",
  "paper",
  "paper-foreground",
  "paper-muted",
  "pin",
  "ground-shadow",
]

const TYPE_SCALE = [
  ["Hero h1", "text-6xl font-bold md:text-7xl"],
  ["Section h2", "text-2xl font-semibold md:text-3xl"],
  ["Project h3", "text-base font-semibold"],
  ["Body", "text-base leading-relaxed"],
  ["Secondary", "text-sm text-muted-foreground"],
  ["Chip", "text-xs font-medium"],
]

const BUTTON_VARIANTS = [
  "default",
  "outline",
  "secondary",
  "ghost",
  "destructive",
  "link",
] as const

function Block({
  title,
  children,
}: {
  title: string
  children: React.ReactNode
}) {
  return (
    <section className="flex flex-col gap-4">
      <h2 className="text-2xl font-semibold">{title}</h2>
      {children}
    </section>
  )
}

export default function StyleguidePage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  if (process.env.ENABLE_STYLEGUIDE !== "1") notFound()
  const { locale } = use(params)
  setRequestLocale(locale)

  return (
    <main
      id="main"
      className="mx-auto flex w-full max-w-content flex-col gap-12 bg-background px-6 pt-sea-top pb-12"
    >
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-3xl font-bold wrap-anywhere">Styleguide</h1>
        <ThemeToggle />
      </div>

      <Block title="Colour tokens">
        <ul className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {COLOR_TOKENS.map((token) => (
            <li key={token} className="flex min-w-0 flex-col gap-1">
              <div
                aria-hidden="true"
                className="h-12 rounded-lg border"
                style={{ background: `var(--${token})` }}
              />
              <code className="text-xs wrap-anywhere">--{token}</code>
            </li>
          ))}
        </ul>
      </Block>

      <Block title="Type scale">
        {TYPE_SCALE.map(([label, className]) => (
          <p key={label} className={className}>
            {label}: Hành trình của Tín
          </p>
        ))}
      </Block>

      <Block title="Glass panel">
        {/* Colour only; the header and content cards add the blur. */}
        <div className="rounded-2xl border border-glass-border bg-glass p-6">
          Text on --glass-bg.
          <p className="text-muted-foreground">Secondary text on glass.</p>
        </div>
      </Block>

      <Block title="Buttons">
        <div className="flex flex-wrap items-center gap-3">
          {BUTTON_VARIANTS.map((variant) => (
            <Button key={variant} variant={variant} size="lg">
              {variant}
            </Button>
          ))}
        </div>
      </Block>

      <Block title="Badges">
        <div className="flex flex-wrap gap-2">
          <Badge>default</Badge>
          <Badge variant="secondary">secondary</Badge>
          <Badge variant="outline">outline</Badge>
        </div>
      </Block>

      <Block title="Notice board">
        <NoticeBoard side="left">
          <CompanySection company={companies[0]} />
        </NoticeBoard>
      </Block>

      <Block title="Journey map">
        <div className="max-w-prose">
          <JourneyMap />
        </div>
      </Block>
    </main>
  )
}
