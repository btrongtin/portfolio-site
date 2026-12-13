import type { ZoneName } from "@/lib/route/types"

/** A presentational band of the island; the landmarks are the sections inside. */
export function Zone({
  name,
  children,
}: {
  name: ZoneName
  children: React.ReactNode
}) {
  return <div data-zone={name}>{children}</div>
}
