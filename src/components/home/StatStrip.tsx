"use client"

import { useQuery } from "@tanstack/react-query"

import { Container } from "@/components/shared/Container"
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
    <section className="bg-ignition text-graphite" aria-label="Marketplace statistics">
      <Container className="grid grid-cols-2 gap-6 py-10 md:grid-cols-4">
        {items.map((item, index) => (
          <Reveal key={item.key} delay={index * 0.06} className="flex flex-col gap-1">
            {isPending || !data ? (
              <Skeleton className="h-12 w-28 bg-graphite/15" />
            ) : (
              <span className="font-mono text-4xl font-medium tabular-nums md:text-5xl">
                {new Intl.NumberFormat("en-BD").format(data[item.key])}
              </span>
            )}
            <span className="font-mono text-xs tracking-widest uppercase">{item.label}</span>
          </Reveal>
        ))}
      </Container>
    </section>
  )
}
