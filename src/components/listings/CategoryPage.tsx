"use client"

import Image from "next/image"
import Link from "next/link"
import { useQuery } from "@tanstack/react-query"

import { ListingBrowser } from "@/components/listings/ListingBrowser"
import { EmptyState } from "@/components/shared/EmptyState"
import { ErrorState } from "@/components/shared/ErrorState"
import { SectionHeading } from "@/components/shared/SectionHeading"
import { buttonVariants } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { publicService } from "@/services/public"

export function CategoryPage({ id }: { id: string }) {
  const { data, isPending, isError, refetch } = useQuery({
    queryKey: ["categories", "active"],
    queryFn: async () => (await publicService.getCategories(true)).data,
  })
  const category = data?.find((item) => item._id === id)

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
      <div className="flex items-center gap-5">
        {category?.image ? (
          <div className="relative hidden size-24 shrink-0 overflow-hidden rounded-xl bg-bone-200 sm:block">
            <Image src={category.image} alt="" fill sizes="96px" className="object-cover" />
          </div>
        ) : null}
        {category ? (
          <SectionHeading as="h1" eyebrow="Category" title={category.name} description={category.description} />
        ) : (
          <Skeleton className="h-16 w-72" />
        )}
      </div>
      <ListingBrowser categoryId={id} />
    </div>
  )
}
