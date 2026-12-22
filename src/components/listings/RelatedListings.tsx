import { ListingCard } from "@/components/listings/ListingCard"
import type { Listing } from "@/types"

export function RelatedListings({ listings }: { listings: Listing[] }) {
  if (listings.length === 0) return null

  return (
    <section aria-labelledby="related" className="flex flex-col gap-8 pt-8 md:pt-12">
      <h2 id="related" className="display-wide text-3xl md:text-4xl">
        More like this
      </h2>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {listings.map((listing) => (
          <ListingCard key={listing._id} listing={listing} />
        ))}
      </div>
    </section>
  )
}
