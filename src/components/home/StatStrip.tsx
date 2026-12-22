"use client"

import { useQuery } from "@tanstack/react-query"

import { Skeleton } from "@/components/ui/skeleton"
import { Reveal } from "@/components/motion/Reveal"
import { publicService } from "@/services/public"

const items = [
  { key: "activeListings", label: "Active listings" },
  { key: "verifiedSellers", label: "Verified sellers" },
  { key: "completedOrders", label: "Completed orders" },
  { key: "categories", label: "Categories" },
] as const

export function StatStrip() {
  const { data, isPending, isError } = useQuery({
    queryKey: ["stats", "public"],
    queryFn: async () => (await publicService.getStats()).data,
  })

  if (isError) return null

  return (
    <section className="px-2 pt-2 md:px-4 md:pt-3" aria-label="Marketplace statistics">
      <div className="mx-auto grid max-w-7xl grid-cols-2 gap-y-6 rounded-[2rem] bg-ignition px-2 py-7 text-ink md:grid-cols-4 md:rounded-[2.5rem] md:py-9">
        {items.map((item, index) => (
          <Reveal key={item.key} delay={index * 0.06} className="flex flex-col gap-1 border-dashed border-ink/35 px-4 even:border-l md:px-8 md:not-first:border-l">
            {isPending || !data ? (
              <Skeleton className="h-12 w-28 bg-ink/15" />
            ) : (
              <span className="display-wide text-4xl tabular-nums md:text-5xl">
                {new Intl.NumberFormat("en-BD").format(data[item.key])}
              </span>
            )}
            <span className="text-sm font-semibold">{item.label}</span>
          </Reveal>
        ))}
      </div>
    </section>
  )
}
