import type { YearMonth } from "@/content/types"

function toMonthYear(value: YearMonth): string {
  const [year, month] = value.split("-")
  return `${month}/${year}`
}

export function formatPeriod(
  start: YearMonth,
  end: YearMonth | null,
  presentLabel: string
): string {
  return `${toMonthYear(start)} – ${end ? toMonthYear(end) : presentLabel}`
}
