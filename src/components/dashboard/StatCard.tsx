import type { ReactNode } from "react"

import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"

export function StatCard({
  label,
  value,
  hint,
  icon,
  loading,
  highlight = false,
  className,
}: {
  label: string
  value: ReactNode
  hint?: string
  icon?: ReactNode
  loading?: boolean
  /** Orange card for the one number that matters most. */
  highlight?: boolean
  className?: string
}) {
  return (
    <div
      className={cn(
        "flex flex-col justify-between gap-5 rounded-3xl border p-5 shadow-brand",
        highlight ? "border-ignition bg-ignition text-ink" : "border-bone-300 bg-bone-50",
        className
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <p className={cn("text-sm font-semibold", !highlight && "text-graphite-muted")}>{label}</p>
        {icon ? (
          <span
            className={cn(
              "flex size-11 items-center justify-center rounded-2xl [&_svg]:size-5",
              highlight ? "bg-ink text-paper" : "bg-ignition-100 text-graphite"
            )}
          >
            {icon}
          </span>
        ) : null}
      </div>
      <div>
        {loading ? (
          <Skeleton className="h-10 w-28" />
        ) : (
          <p className="display-wide text-4xl break-words tabular-nums">{value}</p>
        )}
        {hint ? <p className={cn("mt-2 text-sm", !highlight && "text-graphite-muted")}>{hint}</p> : null}
      </div>
    </div>
  )
}
