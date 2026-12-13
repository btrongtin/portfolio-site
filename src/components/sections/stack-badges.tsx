import { Badge } from "@/components/ui/badge"

export function StackBadges({ stack }: { stack: string[] }) {
  return (
    <ul className="flex flex-wrap gap-2">
      {stack.map((item) => (
        <li key={item} className="max-w-full">
          <Badge
            variant="secondary"
            className="h-auto max-w-full wrap-anywhere whitespace-normal"
          >
            {item}
          </Badge>
        </li>
      ))}
    </ul>
  )
}
