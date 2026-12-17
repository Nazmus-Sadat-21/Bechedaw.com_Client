"use client"

import { Search } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { NativeSelect } from "@/components/ui/native-select"
import { useDebouncedCommit } from "@/hooks/useDebouncedCommit"
import { conditionOptions } from "@/lib/listing-query"
import type { ListingQuery } from "@/services/public"
import type { Category } from "@/types"

interface FilterPanelProps {
  query: ListingQuery
  categories: Category[]
  /** Hide the category select (category pages are already scoped). */
  hideCategory?: boolean
  priceError?: boolean
  onChange: (patch: Record<string, string | undefined>) => void
  onClear: () => void
}

const selectClass = "w-full [&_select]:h-10 [&_select]:bg-bone-50 [&_select]:text-sm"

export function FilterPanel({
  query,
  categories,
  hideCategory,
  priceError,
  onChange,
  onClear,
}: FilterPanelProps) {
  const [search, setSearch] = useDebouncedCommit(query.search ?? "", (v) =>
    onChange({ search: v.trim() || undefined })
  )
  const [location, setLocation] = useDebouncedCommit(query.location ?? "", (v) =>
    onChange({ location: v.trim() || undefined })
  )
  const [minPrice, setMinPrice] = useDebouncedCommit(
    query.minPrice !== undefined ? String(query.minPrice) : "",
    (v) => onChange({ minPrice: v || undefined })
  )
  const [maxPrice, setMaxPrice] = useDebouncedCommit(
    query.maxPrice !== undefined ? String(query.maxPrice) : "",
    (v) => onChange({ maxPrice: v || undefined })
  )

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-2">
        <Label htmlFor="filter-search">Search</Label>
        <div className="relative">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-graphite-muted"
            aria-hidden="true"
          />
          <Input
            id="filter-search"
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search listings"
            className="pl-9"
          />
        </div>
      </div>

      {hideCategory ? null : (
        <div className="flex flex-col gap-2">
          <Label htmlFor="filter-category">Category</Label>
          <NativeSelect
            id="filter-category"
            value={query.category ?? ""}
            onChange={(event) => onChange({ category: event.target.value || undefined })}
            className={selectClass}
          >
            <option value="">All categories</option>
            {categories.map((category) => (
              <option key={category._id} value={category._id}>
                {category.name}
              </option>
            ))}
          </NativeSelect>
        </div>
      )}

      <div className="flex flex-col gap-2">
        <Label htmlFor="filter-min">Price (৳)</Label>
        <div className="flex items-center gap-2">
          <Input
            id="filter-min"
            type="number"
            min={0}
            inputMode="numeric"
            placeholder="Min"
            value={minPrice}
            onChange={(event) => setMinPrice(event.target.value)}
            aria-invalid={priceError}
          />
          <span aria-hidden="true">–</span>
          <Input
            id="filter-max"
            type="number"
            min={0}
            inputMode="numeric"
            placeholder="Max"
            aria-label="Maximum price"
            value={maxPrice}
            onChange={(event) => setMaxPrice(event.target.value)}
            aria-invalid={priceError}
          />
        </div>
        {priceError ? (
          <p role="alert" className="text-xs text-danger">
            Minimum price cannot be higher than maximum price.
          </p>
        ) : null}
      </div>

      <fieldset className="flex flex-col gap-2">
        <legend className="mb-1 text-sm font-medium">Condition</legend>
        {conditionOptions.map((option) => (
          <label key={option.value || "any"} className="flex cursor-pointer items-center gap-2 text-sm">
            <input
              type="radio"
              name="condition"
              value={option.value}
              checked={(query.condition ?? "") === option.value}
              onChange={() => onChange({ condition: option.value || undefined })}
              className="size-4 accent-ignition"
            />
            {option.label}
          </label>
        ))}
      </fieldset>

      <div className="flex flex-col gap-2">
        <Label htmlFor="filter-location">Location</Label>
        <Input
          id="filter-location"
          value={location}
          onChange={(event) => setLocation(event.target.value)}
          placeholder="e.g. Dhaka"
        />
      </div>

      <Button type="button" variant="outline" onClick={onClear}>
        Clear all
      </Button>
    </div>
  )
}
