"use client"

import Link from "next/link"
import { useQuery } from "@tanstack/react-query"

import { CategoryTile } from "@/components/listings/CategoryTile"
import { Stagger, StaggerItem } from "@/components/motion/Stagger"
import { Container } from "@/components/shared/Container"
import { EmptyState } from "@/components/shared/EmptyState"
import { ErrorState } from "@/components/shared/ErrorState"
import { SectionHeading } from "@/components/shared/SectionHeading"
import { buttonVariants } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"
import { publicService } from "@/services/public"

const MAX = 8
const gridClass = "grid auto-rows-[10rem] grid-cols-2 gap-3 sm:auto-rows-[12rem] md:gap-4 lg:grid-cols-4"

/** With all 8 tiles, one large and one wide tile fill the grid exactly. */
function tileSpan(index: number, total: number) {
  if (total !== MAX) return ""
  if (index === 0) return "col-span-2 row-span-2"
  if (index === 5) return "col-span-2"
  return ""
}

export function PopularCategories() {
  const { data, isPending, isError, refetch } = useQuery({
    queryKey: ["categories", "active"],
    queryFn: async () => (await publicService.getCategories(true)).data,
  })
  // Busiest categories first, so the large tile leads somewhere worth browsing.
  const categories = [...(data ?? [])]
    .sort((a, b) => (b.listingCount ?? 0) - (a.listingCount ?? 0))
    .slice(0, MAX)

  return (
    <section className="pb-16 md:pb-24">
      <Container className="flex flex-col gap-10">
        <SectionHeading
          title="Shop by category"
          description="From first guitars to family sofas. Pick a shelf and start looking."
          action={
            <Link
              href="/categories"
              className={cn(buttonVariants({ variant: "outline", size: "lg" }), "rounded-full shadow-none")}
            >
              All categories
            </Link>
          }
        />
        {isPending ? (
          <div className={gridClass}>
            {Array.from({ length: MAX }).map((_, i) => (
              <Skeleton key={i} className={cn("h-full rounded-3xl", tileSpan(i, MAX))} />
            ))}
          </div>
        ) : isError ? (
          <ErrorState onRetry={() => refetch()} />
        ) : categories.length === 0 ? (
          <EmptyState title="No categories yet" />
        ) : (
          <Stagger className={gridClass} stagger={0.05}>
            {categories.map((category, index) => {
              const large = tileSpan(index, categories.length).includes("row-span-2")
              return (
                <StaggerItem
                  key={category._id}
                  whileHover={undefined}
                  className={cn("h-full", tileSpan(index, categories.length))}
                >
                  <CategoryTile category={category} large={large} />
                </StaggerItem>
              )
            })}
          </Stagger>
        )}
      </Container>
    </section>
  )
}
