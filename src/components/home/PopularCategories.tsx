"use client"

import Image from "next/image"
import Link from "next/link"
import { useQuery } from "@tanstack/react-query"
import { ArrowUpRight, Tags } from "lucide-react"

import { Container } from "@/components/shared/Container"
import { EmptyState } from "@/components/shared/EmptyState"
import { ErrorState } from "@/components/shared/ErrorState"
import { SectionHeading } from "@/components/shared/SectionHeading"
import { Card } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { Stagger, StaggerItem } from "@/components/motion/Stagger"
import { publicService } from "@/services/public"

const gridClass = "grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4"

export function PopularCategories() {
  const { data, isPending, isError, refetch } = useQuery({
    queryKey: ["categories", "active"],
    queryFn: async () => (await publicService.getCategories(true)).data,
  })

  return (
    <section className="border-y border-bone-200 bg-bone-50 py-16 md:py-24">
      <Container className="flex flex-col gap-8">
        <SectionHeading
          eyebrow="Categories"
          title="Shop by category"
          description="Jump straight to what you are looking for."
        />
        {isPending ? (
          <div className={gridClass}>
            {Array.from({ length: 8 }).map((_, i) => (
              <Skeleton key={i} className="h-40 rounded-xl" />
            ))}
          </div>
        ) : isError ? (
          <ErrorState onRetry={() => refetch()} />
        ) : data.length === 0 ? (
          <EmptyState title="No categories yet" />
        ) : (
          <Stagger className={gridClass}>
            {data.slice(0, 8).map((category) => (
              <StaggerItem key={category._id} className="h-full">
                <Link href={`/categories/${category._id}`} className="group block h-full rounded-xl">
                  <Card className="relative h-40 overflow-hidden transition-all group-hover:-translate-y-0.5 group-hover:border-ignition group-hover:shadow-brand-hover">
                    {category.image ? (
                      <Image
                        src={category.image}
                        alt=""
                        fill
                        sizes="(min-width: 1024px) 25vw, 50vw"
                        className="object-cover opacity-30 transition-opacity group-hover:opacity-50"
                      />
                    ) : null}
                    <div className="relative flex h-full flex-col justify-between p-4">
                      <span className="flex size-10 items-center justify-center rounded-lg bg-ignition-100 text-ink dark:text-ignition">
                        <Tags className="size-5" aria-hidden="true" />
                      </span>
                      <div className="flex items-end justify-between gap-2">
                        <div>
                          <h3 className="text-base font-bold">{category.name}</h3>
                          {typeof category.listingCount === "number" ? (
                            <p className="font-mono text-xs text-graphite-muted">
                              {category.listingCount} listings
                            </p>
                          ) : null}
                        </div>
                        <ArrowUpRight
                          className="size-5 shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                          aria-hidden="true"
                        />
                      </div>
                    </div>
                  </Card>
                </Link>
              </StaggerItem>
            ))}
          </Stagger>
        )}
      </Container>
    </section>
  )
}
