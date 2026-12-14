import { useEffect, useState } from "react"

import { Dialog, DialogContent } from "@/components/ui/dialog"

import { ProjectDetail } from "./project-detail"

/**
 * The dialog of one board. ProjectBoard downloads this module on the first
 * interaction, so nothing here may be imported statically by the page.
 */
export function ProjectDialog({
  open,
  onOpenChange,
  closeLabel,
  finalFocus,
  ...detail
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  closeLabel: string
  finalFocus: () => HTMLElement | null
} & React.ComponentProps<typeof ProjectDetail>) {
  // Mounted closed for a frame: a dialog that mounts open does not transition.
  const [ready, setReady] = useState(false)
  useEffect(() => {
    const frame = requestAnimationFrame(() => setReady(true))
    return () => cancelAnimationFrame(frame)
  }, [])

  return (
    <Dialog open={open && ready} onOpenChange={onOpenChange}>
      <DialogContent closeLabel={closeLabel} finalFocus={finalFocus}>
        <ProjectDetail {...detail} />
      </DialogContent>
    </Dialog>
  )
}
