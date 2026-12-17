import type { Condition } from "@/types"

import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"

const labels: Record<Condition, string> = {
  new: "New",
  "like-new": "Like new",
  used: "Used",
  refurbished: "Refurbished",
}

interface ConditionBadgeProps {
  condition: Condition
  className?: string
}

export function ConditionBadge({ condition, className }: ConditionBadgeProps) {
  return (
    <Badge variant="outline" className={cn(className)}>
      {labels[condition] ?? condition}
    </Badge>
  )
}
