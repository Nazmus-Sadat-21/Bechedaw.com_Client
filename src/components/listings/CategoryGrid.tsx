"use client"

import { useQuery } from "@tanstack/react-query"

import { CategoryTile } from "@/components/listings/CategoryTile"
import { EmptyState } from "@/components/shared/EmptyState"
import { ErrorState } from "@/components/shared/ErrorState"
import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"
import { publicService } from "@/services/public"

const gridClass = "grid auto-rows-[13rem] gap-4 sm:grid-cols-2 md:auto-rows-[17rem] lg:grid-cols-3"

/** Widens the last tile so the final row never has a gap. */
function lastTileSpan(total: number) {
  return cn(
    total % 2 === 1 && "sm:col-span-2",
    total % 3 === 0 && "lg:col-span-1",
    total % 3 === 1 && "lg:col-span-3",
    total % 3 === 2 && "lg:col-span-2"
  )
}

export function CategoryGrid() {
  const { data, isPending, isError, refetch } = useQuery({
    queryKey: ["categories", "active"],
    queryFn: async () => (await publicService.getCategories(true)).data,
  })

  if (isPending) {
    return (
      <div className={gridClass}>
        {Array.from({ length: 6 }).map((_, i) => (
          <Skeleton key={i} className="h-full rounded-3xl" />
        ))}
      </div>
    )
  }
  if (isError) return <ErrorState onRetry={() => refetch()} />
  if (data.length === 0) return <EmptyState title="No categories yet" />

  return (
    <div className={gridClass}>
      {data.map((category, index) => (
        <div key={category._id} className={index === data.length - 1 ? lastTileSpan(data.length) : undefined}>
          <CategoryTile category={category} showDescription headingLevel="h2" />
        </div>
      ))}
    </div>
  )
}
