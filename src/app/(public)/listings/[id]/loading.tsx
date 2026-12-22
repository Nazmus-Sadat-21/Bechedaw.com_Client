import { Container } from "@/components/shared/Container"
import { ListingCardSkeleton } from "@/components/listings/ListingCardSkeleton"
import { Skeleton } from "@/components/ui/skeleton"

export default function ListingDetailsLoading() {
  return (
    <main className="py-8" aria-busy="true" aria-label="Loading listing">
      <Container className="flex flex-col gap-8">
        <Skeleton className="h-5 w-56" />
        <div className="grid gap-8 lg:grid-cols-12 lg:gap-x-10">
          <Skeleton className="aspect-[5/4] w-full rounded-[2rem] md:rounded-[2.5rem] lg:col-span-7" />
          <div className="flex flex-col gap-5 rounded-[2rem] border border-bone-300 bg-bone-50 p-5 sm:p-8 lg:col-span-5">
            <Skeleton className="h-6 w-40" />
            <Skeleton className="h-10 w-4/5" />
            <Skeleton className="h-8 w-36" />
            <Skeleton className="h-5 w-64" />
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-14 w-full rounded-full" />
            <Skeleton className="h-28 w-full rounded-xl" />
          </div>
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
