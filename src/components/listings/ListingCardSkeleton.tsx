import { Card } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"

export function ListingCardSkeleton() {
  return (
    <Card className="gap-0 rounded-3xl border-bone-300 p-2 hover:translate-y-0">
      <Skeleton className="aspect-[5/4] w-full rounded-2xl" />
      <div className="flex flex-1 flex-col gap-2.5 px-2 pt-4 pb-2">
        <Skeleton className="h-6 w-4/5" />
        <Skeleton className="h-3.5 w-full" />
        <Skeleton className="h-3.5 w-2/3" />
        <Skeleton className="mt-2 h-3.5 w-1/2" />
        <Skeleton className="mt-auto h-11 w-full rounded-xl" />
      </div>
    </Card>
  )
}
