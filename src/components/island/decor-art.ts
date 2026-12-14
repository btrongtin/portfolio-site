/*
 * The painted decor of the zones in ART_ZONES. Imported on the server only: the
 * client overlay gets the URLs, not the import data.
 */
import building from "@/assets/art/decor/shop-building.webp"
import blossomTree from "@/assets/art/decor/tree-blossom.webp"
import roundTree from "@/assets/art/decor/tree-round.webp"
import type { DecorKind } from "@/lib/route/placement"

/** One URL per variant of each kind. */
export const DECOR_ART: Record<DecorKind, readonly string[]> = {
  tree: [roundTree.src, blossomTree.src],
  building: [building.src],
}
