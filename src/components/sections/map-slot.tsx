import type { MapSlot } from "@/content/types"

export type SlotPosition = MapSlot | "next"

/** Grid areas are declared on .journey-map in globals.css. */
const SLOT_AREA: Record<SlotPosition, string> = {
  next: "map-next",
  "top-right": "map-top-right",
  "bottom-left": "map-bottom-left",
  "bottom-right": "map-bottom-right",
}

type Props = {
  href: string
  position: SlotPosition
  title: string
  children: React.ReactNode
}

export function MapSlotLink({ href, position, title, children }: Props) {
  return (
    <a
      href={href}
      className={`${SLOT_AREA[position]} flex min-w-0 flex-col gap-1 rounded-xl border border-border bg-card p-3 wrap-anywhere text-card-foreground hover:border-primary hover:bg-muted md:p-6`}
    >
      <span className="text-base font-semibold md:text-xl">{title}</span>
      {children}
    </a>
  )
}
