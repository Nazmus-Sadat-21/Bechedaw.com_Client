import type { Metadata } from "next"
import { Suspense } from "react"

import { ListingBrowser } from "@/components/listings/ListingBrowser"
import { ListingCardSkeleton } from "@/components/listings/ListingCardSkeleton"
import { Container } from "@/components/shared/Container"
import { SectionHeading } from "@/components/shared/SectionHeading"

export const metadata: Metadata = {
  title: "Browse Listings",
  description: "Search and filter verified pre-owned listings by category, price, condition and location.",
}

export default function ListingsPage() {
  return (
    <main className="py-10">
      <Container className="flex flex-col gap-8">
        <SectionHeading
          as="h1"
          eyebrow="Marketplace"
          title="Browse Listings"
          description="Search, filter and sort everything on Bechedaw."
        />
        <Suspense
          fallback={
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <ListingCardSkeleton key={i} />
              ))}
            </div>
          }
        >
          <ListingBrowser />
        </Suspense>
      </Container>
    </main>
  )
}
