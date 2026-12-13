import { IslandOverlay } from "./island-overlay"

/** The whole page content, as one tall island surrounded by sea. */
export function Island({ children }: { children: React.ReactNode }) {
  return (
    <main id="main" data-island className="island">
      {children}
      <IslandOverlay />
    </main>
  )
}
