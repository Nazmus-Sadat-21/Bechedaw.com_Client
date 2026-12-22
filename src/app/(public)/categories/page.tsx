import type { Metadata } from "next"

import { SearchBar } from "@/components/layout/SearchBar"
import { CategoryGrid } from "@/components/listings/CategoryGrid"
import { Container } from "@/components/shared/Container"
import { SectionHeading } from "@/components/shared/SectionHeading"

export const metadata: Metadata = {
  title: "Categories",
  description: "Browse every Bechedaw category.",
}

export default function CategoriesPage() {
  return (
    <main className="py-10 md:py-14">
      <Container className="flex flex-col gap-10">
        <SectionHeading as="h1" title="Shop by category" description="Every shelf in the shop. Pick one, or search for something specific." action={<SearchBar size="lg" className="w-full md:w-96" />} />
        <CategoryGrid />
      </Container>
    </main>
  )
}
