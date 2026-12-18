"use client"

import type { ReactElement } from "react"

import { ChartContainer, type ChartConfig } from "@/components/ui/chart"
import { Skeleton } from "@/components/ui/skeleton"

export function ChartCard({
  title,
  description,
  config,
  loading,
  empty,
  className,
  children,
}: {
  title: string
  description?: string
  config: ChartConfig
  loading?: boolean
  empty?: boolean
  className?: string
  children: ReactElement
}) {
  return (
    <section className={`flex flex-col gap-3 rounded-xl border border-bone-300 bg-bone-50 p-4 ${className ?? ""}`}>
      <div>
        <h2 className="text-base font-extrabold">{title}</h2>
        {description ? <p className="text-xs text-graphite-muted">{description}</p> : null}
      </div>
      {loading ? (
        <Skeleton className="h-56 w-full" />
      ) : empty ? (
        <div className="flex h-56 items-center justify-center rounded-lg border border-dashed border-bone-300 text-sm text-graphite-muted">
          No data yet
        </div>
      ) : (
        <ChartContainer config={config} className="h-56 w-full">
          {children}
        </ChartContainer>
      )}
    </section>
  )
}
