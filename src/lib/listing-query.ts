import type { ListingQuery } from "@/services/public"
import type { Condition } from "@/types"

export const PAGE_LIMIT = 12

export const sortOptions = [
  { value: "newest", label: "Newest" },
  { value: "price_asc", label: "Price: low to high" },
  { value: "price_desc", label: "Price: high to low" },
  { value: "popular", label: "Most popular" },
] as const

export const conditionOptions: { value: Condition | ""; label: string }[] = [
  { value: "", label: "Any" },
  { value: "new", label: "New" },
  { value: "like-new", label: "Like new" },
  { value: "used", label: "Used" },
  { value: "refurbished", label: "Refurbished" },
]

const conditions = new Set(["new", "like-new", "used", "refurbished"])
const sorts = new Set<string>(sortOptions.map((option) => option.value))

function toNumber(value: string | null) {
  if (value === null || value.trim() === "") return undefined
  const parsed = Number(value)
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : undefined
}

export function parseListingParams(params: URLSearchParams): ListingQuery {
  const condition = params.get("condition")
  const sort = params.get("sort")
  const page = Number(params.get("page"))

  return {
    search: params.get("search")?.trim() || undefined,
    category: params.get("category") || undefined,
    minPrice: toNumber(params.get("minPrice")),
    maxPrice: toNumber(params.get("maxPrice")),
    condition: condition && conditions.has(condition) ? (condition as Condition) : undefined,
    location: params.get("location")?.trim() || undefined,
    sort: sort && sorts.has(sort) ? (sort as ListingQuery["sort"]) : undefined,
    page: Number.isInteger(page) && page > 0 ? page : 1,
    limit: PAGE_LIMIT,
  }
}

export function hasInvalidPriceRange(query: ListingQuery) {
  return (
    query.minPrice !== undefined &&
    query.maxPrice !== undefined &&
    query.minPrice > query.maxPrice
  )
}
