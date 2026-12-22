import { Container } from "@/components/shared/Container"
import { ListingCardSkeleton } from "@/components/listings/ListingCardSkeleton"
import { Skeleton } from "@/components/ui/skeleton"

export default function PublicLoading() {
  return (
    <main className="py-12 md:py-16" aria-busy="true" aria-label="Loading page">
      <Container className="flex flex-col gap-8">
        <div className="flex flex-col gap-3">
          <Skeleton className="h-4 w-28" />
          <Skeleton className="h-12 w-full max-w-xl" />
          <Skeleton className="h-4 w-full max-w-2xl" />
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <ListingCardSkeleton key={i} />
          ))}
        </div>
      </Container>
    </main>
  )
}
