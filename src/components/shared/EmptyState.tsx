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
        "flex min-h-56 flex-col items-center justify-center rounded-3xl border-2 border-dashed border-bone-300 bg-bone-50 px-6 py-12 text-center",
        className
      )}
    >
      <div className="mb-3 flex size-16 -rotate-6 items-center justify-center rounded-2xl bg-ignition text-ink">
        {icon ?? <PackageOpen className="size-7" aria-hidden="true" />}
      </div>
      <h3 className="mt-2 text-xl md:text-2xl">{title}</h3>
      {description ? (
        <p className="mt-2 max-w-sm text-sm text-graphite-muted">{description}</p>
      ) : null}
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  )
}
