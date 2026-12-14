import type { Side } from "@/lib/route/types"

/** A wooden notice board on one side of the island; the road passes the other. */
export function NoticeBoard({
  side,
  children,
}: {
  side: Side
  children: React.ReactNode
}) {
  return (
    <div
      data-route="card"
      data-side={side}
      data-board=""
      className="notice-board"
    >
      <div aria-hidden="true" className="notice-board-roof" />
      <div className="notice-board-frame">{children}</div>
      <div aria-hidden="true" className="notice-board-ground" />
      <div aria-hidden="true" className="notice-board-legs" />
    </div>
  )
}
