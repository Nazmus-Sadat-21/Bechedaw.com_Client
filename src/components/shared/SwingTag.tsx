import { formatCurrency } from "@/lib/format"
import { cn } from "@/lib/utils"

/** Price shown as a shop swing tag. */
export function SwingTag({ value, className }: { value: number; className?: string }) {
  return (
    <span
      className={cn(
        "swing-tag bg-ignition font-display text-base font-extrabold tabular-nums text-ink",
        className
      )}
    >
      {formatCurrency(value)}
    </span>
  )
}
