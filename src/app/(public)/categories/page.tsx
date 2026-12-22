import type { Metadata } from "next"

import { CategoryGrid } from "@/components/listings/CategoryGrid"
import { Container } from "@/components/shared/Container"
import { SectionHeading } from "@/components/shared/SectionHeading"

export const metadata: Metadata = {
  title: "Categories",
  description: "Browse every Bechedaw category.",
}

export default function CategoriesPage() {
  return (
    <main className="py-10">
      <Container className="flex flex-col gap-8">
        <SectionHeading as="h1" eyebrow="Categories" title="Shop by category" description="Pick a category to see its listings." />
        <CategoryGrid />
      </Container>
    </main>
  )
}
