import Image from "next/image"
import Link from "next/link"
import { ArrowUpRight } from "lucide-react"

import { categoryImage } from "@/config/images"
import { cn } from "@/lib/utils"
import type { Category } from "@/types"

interface CategoryTileProps {
  category: Category
  large?: boolean
  showDescription?: boolean
  headingLevel?: "h2" | "h3"
}

export function CategoryTile({
  category,
  large = false,
  showDescription = false,
  headingLevel: Heading = "h3",
}: CategoryTileProps) {
  const image = categoryImage(category)
  const items = category.listingCount

  return (
    <Link
      href={`/categories/${category._id}`}
      className="group relative flex h-full flex-col justify-end overflow-hidden rounded-3xl bg-ink p-4 text-paper md:p-5"
    >
      {image ? (
        <Image
          src={image}
          alt=""
          fill
          sizes={large ? "(min-width: 1024px) 50vw, 100vw" : "(min-width: 1024px) 33vw, 50vw"}
          className="object-cover transition-transform duration-700 ease-out group-hover:scale-105 motion-reduce:transform-none"
        />
      ) : null}
      <span aria-hidden="true" className="absolute inset-0 bg-linear-to-t from-ink/90 via-ink/35 to-transparent" />
      <span className="relative flex items-end justify-between gap-2">
        <span className="min-w-0">
          <Heading
            className={cn(
              "leading-tight text-paper",
              large ? "text-3xl md:text-4xl" : showDescription ? "text-2xl md:text-2xl" : "text-base sm:text-xl md:text-xl"
            )}
          >
            {category.name}
          </Heading>
          {showDescription && category.description ? (
            <span className="mt-1 line-clamp-1 text-paper/80">{category.description}</span>
          ) : null}
          {typeof items === "number" ? (
            <span className="mt-1 block text-sm text-paper/80">
              {items} {items === 1 ? "listing" : "listings"}
            </span>
          ) : null}
        </span>
        <span className="hidden size-10 shrink-0 items-center justify-center rounded-xl bg-paper text-ink transition-colors group-hover:bg-ignition sm:flex">
          <ArrowUpRight className="size-5" aria-hidden="true" />
        </span>
      </span>
    </Link>
  )
}
