import type { Side } from "@/lib/route/types"

/** A glass card on one side of the island; the road passes on the other. */
export function IslandCard({
  side,
  label,
  children,
}: {
  side: Side
  label?: string
  children: React.ReactNode
}) {
  return (
    <div data-route="card" data-side={side} className="island-card">
      {label && (
        <p className="mb-4 inline-block rounded-full bg-secondary px-3 py-1 text-xs font-semibold text-secondary-foreground">
          {label}
        </p>
      )}
      {children}
    </div>
  )
}
