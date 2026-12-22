import type { Metadata } from "next"
import { Suspense } from "react"

import { CategoryPage } from "@/components/listings/CategoryPage"
import { Container } from "@/components/shared/Container"
import { Skeleton } from "@/components/ui/skeleton"
import { serverGet } from "@/lib/server-api"
import type { Category } from "@/types"

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>
}): Promise<Metadata> {
  const { id } = await params
  const response = await serverGet<Category[]>("/categories", { active: "true" }).catch(() => null)
  const category = response?.data.find((item) => item._id === id)
  if (!category) return { title: "Category" }
  return {
    title: category.name,
    description: category.description || `Browse verified pre-owned ${category.name} listings on Bechedaw.`,
  }
}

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
