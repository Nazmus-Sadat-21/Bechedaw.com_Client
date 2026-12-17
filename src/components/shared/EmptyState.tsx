import type { ReactNode } from "react"

import { PackageOpen } from "lucide-react"

import { cn } from "@/lib/utils"

interface EmptyStateProps {
  title: string
  description?: string
  action?: ReactNode
  icon?: ReactNode
  className?: string
}

export function EmptyState({
  title,
  description,
  action,
  icon,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        "flex min-h-56 flex-col items-center justify-center rounded-xl border border-dashed border-bone-300 bg-bone-50 px-6 py-12 text-center",
        className
      )}
    >
      <div className="mb-4 flex size-12 items-center justify-center rounded-full bg-bone-200 text-graphite-muted">
        {icon ?? <PackageOpen className="size-5" aria-hidden="true" />}
      </div>
      <p className="mono-label text-graphite-muted">Nothing here yet</p>
      <h3 className="mt-2 text-lg">{title}</h3>
      {description ? (
        <p className="mt-2 max-w-sm text-sm text-graphite-muted">{description}</p>
      ) : null}
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  )
}
