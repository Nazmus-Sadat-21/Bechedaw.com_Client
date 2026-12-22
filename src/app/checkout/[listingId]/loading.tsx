import { Container } from "@/components/shared/Container"
import { Skeleton } from "@/components/ui/skeleton"

export default function CheckoutLoading() {
  return (
    <main className="py-10" aria-busy="true" aria-label="Loading checkout">
      <Container className="mx-auto grid max-w-5xl gap-8 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <div className="flex flex-col gap-4">
          <Skeleton className="h-9 w-56" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-12 w-40" />
        </div>
        <Skeleton className="h-80 rounded-xl" />
      </Container>
    </main>
  )
}
