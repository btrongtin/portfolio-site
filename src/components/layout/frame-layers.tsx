import { SceneBackground } from "./scene-background"

/** Decorative fixed layers L0, L1 and L3; see globals.css. */
export function FrameLayers() {
  return (
    <>
      <div data-layer="L0" aria-hidden="true">
        <SceneBackground />
      </div>
      <div data-layer="L1" aria-hidden="true" />
      <div data-layer="L3" aria-hidden="true">
        <SceneBackground />
      </div>
    </>
  )
}
