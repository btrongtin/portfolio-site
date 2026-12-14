import type { Side } from "@/lib/route/types"

/** A glass card on one side of the island; the road passes on the other. */
export function IslandCard({
  side,
  children,
}: {
  side: Side
  children: React.ReactNode
}) {
  return (
    <div data-route="card" data-side={side} className="island-card">
      {children}
    </div>
  )
}
