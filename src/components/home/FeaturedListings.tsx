"use client"

import Link from "next/link"
import { useQuery } from "@tanstack/react-query"

import { ListingCard } from "@/components/listings/ListingCard"
import { ListingCardSkeleton } from "@/components/listings/ListingCardSkeleton"
import { Container } from "@/components/shared/Container"
import { EmptyState } from "@/components/shared/EmptyState"
import { ErrorState } from "@/components/shared/ErrorState"
import { SectionHeading } from "@/components/shared/SectionHeading"
import { buttonVariants } from "@/components/ui/button"
import { Stagger, StaggerItem } from "@/components/motion/Stagger"
import { cn } from "@/lib/utils"
import { publicService } from "@/services/public"

const gridClass = "grid gap-4 lg:gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"

export function FeaturedListings() {
  const { data, isPending, isError, refetch } = useQuery({
    queryKey: ["listings", "featured"],
    queryFn: async () => (await publicService.getFeaturedListings(8)).data,
  })

  return (
    <section className="py-16 md:py-24">
      <Container className="flex flex-col gap-10">
        <SectionHeading
          title="Fresh finds worth a look"
          description="Hand-picked listings from verified sellers."
          action={
            <Link href="/listings" className={cn(buttonVariants({ variant: "outline", size: "lg" }), "rounded-full shadow-none")}>
              Browse all
            </Link>
          }
        />
        {isPending ? (
          <div className={gridClass}>
            {Array.from({ length: 8 }).map((_, i) => (
              <ListingCardSkeleton key={i} />
            ))}
          </div>
        ) : isError ? (
          <ErrorState onRetry={() => refetch()} />
        ) : data.length === 0 ? (
          <EmptyState
            title="No featured listings yet"
            description="Check back soon, or browse everything on the marketplace."
            action={
              <Link href="/listings" className={buttonVariants()}>
                Explore Listings
              </Link>
            }
          />
        ) : (
          <Stagger className={gridClass}>
            {data.map((listing) => (
              <StaggerItem key={listing._id} className="h-full">
                <ListingCard listing={listing} />
              </StaggerItem>
            ))}
          </Stagger>
        )}
      </Container>
    </section>
  )
}
