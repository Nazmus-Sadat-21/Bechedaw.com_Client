"use client"

import Image from "next/image"
import Link from "next/link"
import { useQuery } from "@tanstack/react-query"

import { ListingBrowser } from "@/components/listings/ListingBrowser"
import { EmptyState } from "@/components/shared/EmptyState"
import { ErrorState } from "@/components/shared/ErrorState"
import { buttonVariants } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { categoryImage } from "@/config/images"
import { publicService } from "@/services/public"

export function CategoryPage({ id }: { id: string }) {
  const { data, isPending, isError, refetch } = useQuery({
    queryKey: ["categories", "active"],
    queryFn: async () => (await publicService.getCategories(true)).data,
  })
  const category = data?.find((item) => item._id === id)

  const image = category ? categoryImage(category) : null

  if (isError) return <ErrorState onRetry={() => refetch()} />

  if (!isPending && !category) {
    return (
      <EmptyState
        title="Category not found"
        description="This category does not exist or is no longer active."
        action={
          <Link href="/categories" className={buttonVariants()}>
            All categories
          </Link>
        }
      />
    )
  }

  return (
    <div className="flex flex-col gap-8">
      <div className="relative flex min-h-64 flex-col justify-end overflow-hidden rounded-[2rem] border border-ink-600/60 bg-ink p-6 text-paper md:min-h-80 md:rounded-[2.5rem] md:p-12">
        {image ? (
          <Image
            src={image}
            alt=""
            fill
            preload
            sizes="(min-width: 1280px) 1280px, 100vw"
            className="object-cover"
          />
        ) : null}
        <span
          aria-hidden="true"
          className="absolute inset-0 bg-linear-to-t from-ink via-ink/60 to-ink/10 md:bg-linear-to-r md:via-ink/70"
        />
        {category ? (
          <div className="relative max-w-2xl">
            <h1 className="display-wide text-4xl text-paper sm:text-6xl lg:text-7xl">{category.name}</h1>
            {category.description ? <p className="mt-4 text-lg text-paper/80">{category.description}</p> : null}
          </div>
        ) : (
          <Skeleton className="relative h-14 w-72 bg-ink-600" />
        )}
      </div>
      <ListingBrowser categoryId={id} />
    </div>
  )
}
