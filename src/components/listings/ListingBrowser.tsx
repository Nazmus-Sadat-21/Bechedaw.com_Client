"use client"

import * as React from "react"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { keepPreviousData, useQuery } from "@tanstack/react-query"
import { SlidersHorizontal, X } from "lucide-react"

import { FilterPanel } from "@/components/listings/FilterPanel"
import { ListingCard } from "@/components/listings/ListingCard"
import { ListingCardSkeleton } from "@/components/listings/ListingCardSkeleton"
import { EmptyState } from "@/components/shared/EmptyState"
import { ErrorState } from "@/components/shared/ErrorState"
import { Button } from "@/components/ui/button"
import { NativeSelect } from "@/components/ui/native-select"
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination"
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { conditionOptions, hasInvalidPriceRange, parseListingParams, sortOptions } from "@/lib/listing-query"
import { formatCurrency } from "@/lib/format"
import { publicService } from "@/services/public"

interface ListingBrowserProps {
  /** When set, results are scoped to this category and the category filter is hidden. */
  categoryId?: string
}

function pageWindow(current: number, total: number) {
  const pages = new Set([1, total, current - 1, current, current + 1])
  const sorted = [...pages].filter((p) => p >= 1 && p <= total).sort((a, b) => a - b)
  const out: (number | "gap")[] = []
  sorted.forEach((p, i) => {
    if (i > 0 && p - sorted[i - 1] > 1) out.push("gap")
    out.push(p)
  })
  return out
}

export function ListingBrowser({ categoryId }: ListingBrowserProps) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const [sheetOpen, setSheetOpen] = React.useState(false)

  const parsed = parseListingParams(new URLSearchParams(searchParams.toString()))
  const query = categoryId ? { ...parsed, category: categoryId } : parsed
  const priceError = hasInvalidPriceRange(query)

  const categoriesQuery = useQuery({
    queryKey: ["categories", "active"],
    queryFn: async () => (await publicService.getCategories(true)).data,
  })
  const categories = categoriesQuery.data ?? []

  const listingsQuery = useQuery({
    queryKey: ["listings", query],
    queryFn: () => publicService.getListings(query),
    enabled: !priceError,
    placeholderData: keepPreviousData,
  })

  function buildHref(patch: Record<string, string | undefined>, keepPage = false) {
    const next = new URLSearchParams(searchParams.toString())
    Object.entries(patch).forEach(([key, value]) => {
      if (value === undefined || value === "") next.delete(key)
      else next.set(key, value)
    })
    if (!keepPage) next.delete("page")
    const qs = next.toString()
    return qs ? `${pathname}?${qs}` : pathname
  }

  function update(patch: Record<string, string | undefined>) {
    router.push(buildHref(patch), { scroll: false })
  }

  function clearAll() {
    router.push(pathname, { scroll: false })
  }

  const chips: { key: string; label: string }[] = []
  if (query.search) chips.push({ key: "search", label: `Search: ${query.search}` })
  if (!categoryId && query.category) {
    const name = categories.find((c) => c._id === query.category)?.name ?? "Category"
    chips.push({ key: "category", label: name })
  }
  if (query.condition) {
    const label = conditionOptions.find((o) => o.value === query.condition)?.label
    chips.push({ key: "condition", label: `Condition: ${label}` })
  }
  if (query.minPrice !== undefined) chips.push({ key: "minPrice", label: `Min ${formatCurrency(query.minPrice)}` })
  if (query.maxPrice !== undefined) chips.push({ key: "maxPrice", label: `Max ${formatCurrency(query.maxPrice)}` })
  if (query.location) chips.push({ key: "location", label: `Location: ${query.location}` })

  const panel = (showHeader: boolean) => (
    <FilterPanel
      query={query}
      categories={categories}
      hideCategory={Boolean(categoryId)}
      priceError={priceError}
      showHeader={showHeader}
      onChange={update}
      onClear={clearAll}
    />
  )

  const listings = listingsQuery.data?.data ?? []
  const meta = listingsQuery.data?.meta
  const totalPages = meta?.totalPages ?? 1
  const currentPage = query.page ?? 1

  return (
    <div className="grid gap-8 lg:grid-cols-[18.5rem_1fr]">
      <aside className="hidden lg:block" aria-label="Filters">
        <div className="sticky top-24 max-h-[calc(100dvh-7rem)] overflow-y-auto overscroll-contain rounded-3xl border border-bone-300 bg-bone-50 p-5 shadow-brand [scrollbar-width:thin]">
          {panel(true)}
        </div>
      </aside>

      <div className="flex min-w-0 flex-col gap-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
              <SheetTrigger render={<Button variant="secondary" className="rounded-full px-5 lg:hidden" />}>
                <SlidersHorizontal aria-hidden="true" />
                Filters
              </SheetTrigger>
              <SheetContent side="left" className="w-[85%] overflow-y-auto sm:max-w-sm">
                <SheetHeader>
                  <SheetTitle className="display-wide text-2xl">Filters</SheetTitle>
                </SheetHeader>
                <div className="px-4 pb-6">{panel(false)}</div>
              </SheetContent>
            </Sheet>
            <p className="font-display text-lg font-extrabold" aria-live="polite">
              {meta ? `${meta.total} result${meta.total === 1 ? "" : "s"}` : "Loading..."}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <label htmlFor="sort" className="hidden text-sm text-graphite-muted sm:block">
              Sort by
            </label>
            <NativeSelect
              id="sort"
              value={query.sort ?? "newest"}
              onChange={(event) => update({ sort: event.target.value === "newest" ? undefined : event.target.value })}
              className="[&_select]:h-11 [&_select]:rounded-full [&_select]:border-bone-300 [&_select]:bg-bone-50 [&_select]:pl-4 [&_select]:font-semibold [&_select]:hover:border-graphite"
            >
              {sortOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </NativeSelect>
          </div>
        </div>

        {chips.length > 0 ? (
          <ul className="flex flex-wrap items-center gap-2" aria-label="Active filters">
            {chips.map((chip) => (
              <li key={chip.key}>
                <button
                  type="button"
                  onClick={() => update({ [chip.key]: undefined })}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-graphite px-3.5 py-1.5 text-sm font-medium text-bone shadow-sm transition-all hover:bg-ignition hover:text-ink"
                  aria-label={`Remove filter ${chip.label}`}
                >
                  {chip.label}
                  <X className="size-3" aria-hidden="true" />
                </button>
              </li>
            ))}
            <li>
              <Button type="button" variant="link" size="xs" onClick={clearAll}>
                Clear all
              </Button>
            </li>
          </ul>
        ) : null}

        {priceError ? (
          <ErrorState title="Check your price range" message="Minimum price cannot be higher than maximum price." />
        ) : listingsQuery.isPending ? (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <ListingCardSkeleton key={i} />
            ))}
          </div>
        ) : listingsQuery.isError ? (
          <ErrorState onRetry={() => listingsQuery.refetch()} />
        ) : listings.length === 0 ? (
          <EmptyState
            title="No listings match your filters"
            description="Try removing a filter or searching for something else."
            action={
              <Button variant="outline" onClick={clearAll} className="rounded-full">
                Reset filters
              </Button>
            }
          />
        ) : (
          <div
            className={`grid gap-4 transition-opacity sm:grid-cols-2 xl:grid-cols-3 ${listingsQuery.isPlaceholderData ? "opacity-60" : ""}`}
          >
            {listings.map((listing, index) => (
              <ListingCard key={listing._id} listing={listing} eager={index < 3} />
            ))}
          </div>
        )}

        {totalPages > 1 && !priceError ? (
          <Pagination>
            <PaginationContent>
              <PaginationItem>
                <PaginationPrevious
                  href={buildHref({ page: String(currentPage - 1) }, true)}
                  aria-disabled={currentPage <= 1}
                  className={currentPage <= 1 ? "pointer-events-none opacity-50" : undefined}
                  onClick={(event) => {
                    event.preventDefault()
                    if (currentPage > 1) router.push(buildHref({ page: String(currentPage - 1) }, true), { scroll: true })
                  }}
                />
              </PaginationItem>
              {pageWindow(currentPage, totalPages).map((p, i) =>
                p === "gap" ? (
                  <PaginationItem key={`gap-${i}`}>
                    <PaginationEllipsis />
                  </PaginationItem>
                ) : (
                  <PaginationItem key={p}>
                    <PaginationLink
                      href={buildHref({ page: p === 1 ? undefined : String(p) }, true)}
                      isActive={p === currentPage}
                      onClick={(event) => {
                        event.preventDefault()
                        router.push(buildHref({ page: p === 1 ? undefined : String(p) }, true), { scroll: true })
                      }}
                    >
                      {p}
                    </PaginationLink>
                  </PaginationItem>
                )
              )}
              <PaginationItem>
                <PaginationNext
                  href={buildHref({ page: String(currentPage + 1) }, true)}
                  aria-disabled={currentPage >= totalPages}
                  className={currentPage >= totalPages ? "pointer-events-none opacity-50" : undefined}
                  onClick={(event) => {
                    event.preventDefault()
                    if (currentPage < totalPages) router.push(buildHref({ page: String(currentPage + 1) }, true), { scroll: true })
                  }}
                />
              </PaginationItem>
            </PaginationContent>
          </Pagination>
        ) : null}
      </div>
    </div>
  )
}

