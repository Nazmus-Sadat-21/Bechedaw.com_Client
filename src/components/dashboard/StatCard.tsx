import type { ReactNode } from "react"

import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"

export function StatCard({
  label,
  value,
  hint,
  icon,
  loading,
  className,
}: {
  label: string
  value: ReactNode
  hint?: string
  icon?: ReactNode
  loading?: boolean
  className?: string
}) {
  return (
    <div className={cn("flex flex-col gap-2 rounded-xl border border-bone-300 bg-bone-50 p-4", className)}>
      <div className="flex items-center justify-between gap-2">
        <p className="mono-label text-graphite-muted">{label}</p>
        {icon ? <span className="text-ignition-600 dark:text-ignition">{icon}</span> : null}
      </div>
      {loading ? (
        <Skeleton className="h-9 w-24" />
      ) : (
        <p className="font-mono text-3xl leading-none font-bold tracking-tight">{value}</p>
      )}
      {hint ? <p className="text-xs text-graphite-muted">{hint}</p> : null}
    </div>
  )
}
