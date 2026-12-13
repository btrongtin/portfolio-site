import { useTranslations } from "next-intl"

import { companies } from "@/content/companies"
import type { MapSlot } from "@/content/types"
import { formatPeriod } from "@/lib/format"

type Slot = MapSlot | "next"

/** Dashed legs in travel order: bottom left, bottom right, top right, "?". */
const ARROWS = [
  "M250 278C285 300 320 300 352 278",
  "M462 222C488 196 488 176 462 152",
  "M372 92C340 66 300 66 266 88",
]

/** Placeholder art; positions of the stops live on .map-node in globals.css. */
function MapArt() {
  return (
    <svg
      viewBox="0 0 600 360"
      aria-hidden="true"
      focusable="false"
      className="absolute inset-0 size-full"
    >
      <defs>
        <marker
          id="map-arrow"
          viewBox="0 0 10 10"
          refX="7"
          refY="5"
          markerWidth="7"
          markerHeight="7"
          orient="auto"
        >
          <path d="M0 0 10 5 0 10Z" className="fill-primary" />
        </marker>
      </defs>
      <rect width="600" height="360" className="fill-sea" />
      <path
        d="M70 55C150 15 450 10 530 55c60 37 62 217 10 253-90 44-390 44-470 0C18 272 18 92 70 55Z"
        className="fill-coast"
      />
      <path
        d="M92 72c70-34 346-39 423 0 51 32 53 190 7 220-82 38-352 38-434 0C40 262 42 104 92 72Z"
        className="fill-zone-park"
      />
      <g>
        <ellipse
          cx="170"
          cy="250"
          rx="112"
          ry="58"
          className="fill-zone-market"
        />
        <ellipse cx="430" cy="250" rx="112" ry="58" className="fill-zone-fun" />
        <ellipse
          cx="430"
          cy="120"
          rx="112"
          ry="58"
          className="fill-zone-city"
        />
        <ellipse
          cx="170"
          cy="120"
          rx="112"
          ry="58"
          className="fill-zone-build"
        />
      </g>
      {/* Stalls, a wheel, towers and a crane */}
      <g className="fill-decor-building">
        <path d="M86 270h30v18H86zM230 228h26v16h-26z" />
        <path d="M486 92h20v46h-20zM512 108h16v30h-16zM342 130h18v30h-18z" />
        <path d="M84 108h6v42h-6zM84 108h40v6H84z" />
      </g>
      <g className="fill-primary">
        <path d="M82 270l19-14 19 14zM227 228l16-12 16 12z" />
      </g>
      <circle
        cx="494"
        cy="262"
        r="22"
        fill="none"
        strokeWidth="5"
        className="stroke-decor-building"
      />
      <g className="fill-decor-tree">
        <circle cx="300" cy="180" r="14" />
        <circle cx="322" cy="190" r="10" />
        <circle cx="300" cy="330" r="9" />
      </g>
      {/* Fog over the part of the island still ahead */}
      <ellipse
        cx="170"
        cy="120"
        rx="118"
        ry="64"
        className="fill-vignette-placeholder"
      />
      <g
        fill="none"
        strokeWidth="3.5"
        strokeDasharray="8 8"
        strokeLinecap="round"
        markerEnd="url(#map-arrow)"
        className="stroke-primary"
      >
        {ARROWS.map((d) => (
          <path key={d} data-map-arrow d={d} />
        ))}
      </g>
    </svg>
  )
}

function MapNode({
  href,
  slot,
  badge,
  title,
  period,
}: {
  href: string
  slot: Slot
  badge: string
  title: string
  period?: string
}) {
  return (
    <a href={href} data-map-node data-slot={slot} className="map-node">
      <span
        className={`flex size-8 shrink-0 items-center justify-center rounded-full text-sm font-bold ${
          slot === "next"
            ? "bg-secondary text-secondary-foreground"
            : "bg-primary text-primary-foreground"
        }`}
      >
        {badge}
      </span>
      <span className="sr-only @md:not-sr-only @md:min-w-0">
        <span className="block text-sm leading-5 font-semibold">{title}</span>{" "}
        {period && (
          <span className="block text-xs leading-4 text-muted-foreground">
            {period}
          </span>
        )}
      </span>
    </a>
  )
}

export function JourneyMap() {
  const t = useTranslations("journey")
  const company = useTranslations("company")
  const stops = companies.map((item, index) => ({
    ...item,
    badge: String(index + 1),
    period: formatPeriod(item.start, item.end, company("present")),
  }))

  return (
    <div className="@container flex flex-col gap-3">
      {/* DOM (and Tab) order is chronological; CSS places the stops. */}
      <div className="relative aspect-5/3 overflow-hidden rounded-2xl">
        <MapArt />
        {stops.map((stop) => (
          <MapNode
            key={stop.id}
            href={`#${stop.id}`}
            slot={stop.mapSlot}
            badge={stop.badge}
            title={stop.name}
            period={stop.period}
          />
        ))}
        <MapNode
          href="#contact"
          slot="next"
          badge="?"
          title={t("next.title")}
        />
      </div>
      <ul
        data-map-legend
        aria-hidden="true"
        className="flex flex-col gap-1 text-sm text-muted-foreground @md:hidden"
      >
        {stops.map((stop) => (
          <li key={stop.id}>
            {stop.badge} · {stop.name} · {stop.period}
          </li>
        ))}
        <li>? · {t("next.title")}</li>
      </ul>
      <p className="max-w-prose text-muted-foreground">{t("next.body")}</p>
    </div>
  )
}
