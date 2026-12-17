"use client"

import Image from "next/image"
import Link from "next/link"
import { useQuery } from "@tanstack/react-query"
import { ArrowUpRight, Tags } from "lucide-react"

import { EmptyState } from "@/components/shared/EmptyState"
import { ErrorState } from "@/components/shared/ErrorState"
import { Card } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { publicService } from "@/services/public"

const gridClass = "grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"

export function CategoryGrid() {
  const { data, isPending, isError, refetch } = useQuery({
    queryKey: ["categories", "active"],
    queryFn: async () => (await publicService.getCategories(true)).data,
  })

  if (isPending) {
    return (
      <div className={gridClass}>
        {Array.from({ length: 8 }).map((_, i) => (
          <Skeleton key={i} className="h-44 rounded-xl" />
        ))}
      </div>
    )
  }
  if (isError) return <ErrorState onRetry={() => refetch()} />
  if (data.length === 0) return <EmptyState title="No categories yet" />

  return (
    <div className={gridClass}>
      {data.map((category) => (
        <Link key={category._id} href={`/categories/${category._id}`} className="group block h-full rounded-xl">
          <Card className="relative h-44 overflow-hidden transition-colors group-hover:border-ignition">
            {category.image ? (
              <Image
                src={category.image}
                alt=""
                fill
                sizes="(min-width: 1280px) 25vw, (min-width: 640px) 50vw, 100vw"
                className="object-cover opacity-30 transition-opacity group-hover:opacity-50"
              />
            ) : null}
            <div className="relative flex h-full flex-col justify-between p-5">
              <Tags className="size-6" aria-hidden="true" />
              <div className="flex items-end justify-between gap-2">
                <div className="min-w-0">
                  <h2 className="truncate text-lg font-bold">{category.name}</h2>
                  {category.description ? (
                    <p className="line-clamp-1 text-sm text-graphite-muted">{category.description}</p>
                  ) : null}
                  {typeof category.listingCount === "number" ? (
                    <p className="font-mono text-xs text-graphite-muted">{category.listingCount} listings</p>
                  ) : null}
                </div>
                <ArrowUpRight className="size-5 shrink-0" aria-hidden="true" />
              </div>
            </div>
          </Card>
        </Link>
      ))}
    </div>
  )
}
