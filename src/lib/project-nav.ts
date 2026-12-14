/** Previous/next among one company's projects: no wrapping at either end. */
export function stepProject(
  index: number,
  delta: -1 | 1,
  total: number
): number {
  return Math.min(Math.max(index + delta, 0), total - 1)
}

export function navState(index: number, total: number) {
  return { canPrev: index > 0, canNext: index < total - 1 }
}
