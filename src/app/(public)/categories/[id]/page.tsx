import type { Metadata } from "next"
import { Suspense } from "react"

import { CategoryPage } from "@/components/listings/CategoryPage"
import { Container } from "@/components/shared/Container"
import { Skeleton } from "@/components/ui/skeleton"

export const metadata: Metadata = { title: "Category" }

export default async function CategoryRoute({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  return (
    <main className="py-10">
      <Container>
        <Suspense fallback={<Skeleton className="h-96 w-full rounded-xl" />}>
          <CategoryPage id={id} />
        </Suspense>
      </Container>
    </main>
  )
}
