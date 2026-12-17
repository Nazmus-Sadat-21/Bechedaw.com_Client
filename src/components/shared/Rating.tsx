import { Star, StarHalf } from "lucide-react"

import { cn } from "@/lib/utils"

interface RatingProps {
  value: number
  count?: number
  size?: "sm" | "md" | "lg"
  className?: string
}

export function Rating({ value, count, size = "md", className }: RatingProps) {
  const rounded = Math.round(Math.min(5, Math.max(0, value)) * 2) / 2
  const full = Math.floor(rounded)
  const hasHalf = rounded - full >= 0.5

  return (
    <div
      className={cn("inline-flex items-center gap-1", className)}
      aria-label={`Rated ${value.toFixed(1)} out of 5`}
    >
      <div className="flex items-center gap-0.5 text-ignition" aria-hidden="true">
        {Array.from({ length: full }, (_, index) => (
          <Star
            key={`full-${index}`}
            className={cn(
              "fill-current",
              size === "sm" && "size-3.5",
              size === "md" && "size-4",
              size === "lg" && "size-5"
            )}
          />
        ))}
        {hasHalf ? (
          <StarHalf
            className={cn(
              "fill-current",
              size === "sm" && "size-3.5",
              size === "md" && "size-4",
              size === "lg" && "size-5"
            )}
          />
        ) : null}
        {Array.from({ length: 5 - full - (hasHalf ? 1 : 0) }, (_, index) => (
          <Star
            key={`empty-${index}`}
            className={cn(
              "text-bone-300",
              size === "sm" && "size-3.5",
              size === "md" && "size-4",
              size === "lg" && "size-5"
            )}
          />
        ))}
      </div>
      <span className="font-mono text-xs text-graphite-muted">{value.toFixed(1)}</span>
      {typeof count === "number" ? (
        <span className="font-mono text-xs text-graphite-muted">({count})</span>
      ) : null}
    </div>
  )
}
