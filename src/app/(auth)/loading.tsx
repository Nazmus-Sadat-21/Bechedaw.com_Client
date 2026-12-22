import { Skeleton } from "@/components/ui/skeleton"

export default function AuthLoading() {
  return (
    <div
      className="grid min-h-dvh gap-2 bg-background p-2 md:p-3 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]"
      aria-busy="true"
      aria-label="Loading form"
    >
      <div className="h-60 rounded-[2rem] bg-ink lg:h-[calc(100dvh-1.5rem)] lg:min-h-[38rem] lg:rounded-[2.5rem]" />
      <div className="mx-auto flex w-full max-w-lg flex-col justify-center gap-6 px-2 py-10">
        <Skeleton className="h-13 w-full rounded-full" />
        <Skeleton className="h-12 w-3/5" />
        <Skeleton className="h-12 w-full rounded-xl" />
        <Skeleton className="h-12 w-full rounded-xl" />
        <Skeleton className="h-13 w-full rounded-full" />
      </div>
    </div>
  )
}
