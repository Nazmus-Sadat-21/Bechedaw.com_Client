import { formatCurrency } from "@/lib/format"
import { cn } from "@/lib/utils"

interface PriceTagProps {
  value: number
  size?: "sm" | "default" | "lg"
  className?: string
}

export function PriceTag({ value, size = "default", className }: PriceTagProps) {
  return (
    <span
      className={cn(
        "inline-flex items-baseline gap-1 font-mono font-medium tabular-nums text-graphite",
        size === "sm" && "text-sm",
        size === "default" && "text-lg",
        size === "lg" && "text-3xl md:text-4xl",
        className
      )}
    >
      <span className="underline decoration-ignition decoration-2 underline-offset-4">
        {formatCurrency(value)}
      </span>
    </span>
  )
}
