"use client"

import * as React from "react"
import { LayoutGrid, MapPin, RotateCcw, Search, SlidersHorizontal, Tag } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { NativeSelect } from "@/components/ui/native-select"
import { useDebouncedCommit } from "@/hooks/useDebouncedCommit"
import { conditionOptions } from "@/lib/listing-query"
import { cn } from "@/lib/utils"
import type { ListingQuery } from "@/services/public"
import type { Category } from "@/types"

interface FilterPanelProps {
  query: ListingQuery
  categories: Category[]
  /** Hide the category list (category pages are already scoped). */
  hideCategory?: boolean
  priceError?: boolean
  /** Show the panel heading on the desktop sidebar (the mobile sheet has its own title). */
  showHeader?: boolean
  onChange: (patch: Record<string, string | undefined>) => void
  onClear: () => void
}

const pricePresets = [
  { label: "Under ৳5,000", min: undefined, max: 5000 },
  { label: "৳5,000 – 20,000", min: 5000, max: 20000 },
  { label: "৳20,000 – 50,000", min: 20000, max: 50000 },
  { label: "Over ৳50,000", min: 50000, max: undefined },
]
const cities = ["Dhaka", "Chattogram", "Sylhet", "Rajshahi", "Khulna"]

const labelClass = "mono-label text-graphite-muted"
const inputClass = "h-11 rounded-xl bg-bone-50"
const selectClass =
  "w-full [&_select]:h-11 [&_select]:rounded-xl [&_select]:border-bone-300 [&_select]:bg-bone-50 [&_select]:font-medium [&_select]:focus-visible:border-ignition [&_select]:focus-visible:ring-2 [&_select]:focus-visible:ring-ignition/40"
const chipClass = (active: boolean) =>
  cn(
    "cursor-pointer rounded-full border px-3 py-1.5 text-xs font-semibold transition-all has-focus-visible:ring-2 has-focus-visible:ring-ignition",
    active
      ? "border-graphite bg-graphite text-bone shadow-sm"
      : "border-bone-300 bg-bone-50 text-graphite hover:border-graphite hover:bg-bone-200"
  )
const sectionClass = "flex flex-col gap-3 border-t border-dashed border-bone-300 pt-5"

export function FilterPanel({
  query,
  categories,
  hideCategory,
  priceError,
  showHeader = false,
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

  const id = React.useId()

  return (
    <div className="flex flex-col gap-5">
      {showHeader ? (
        <div className="flex items-center justify-between gap-2">
          <p className="flex items-center gap-2 font-display text-lg font-extrabold">
            <SlidersHorizontal className="size-4 text-ignition" aria-hidden="true" />
            Filters
          </p>
          <button
            type="button"
            onClick={onClear}
            className="cursor-pointer rounded-full px-2 py-1 text-xs font-semibold text-graphite-muted transition-colors hover:bg-bone-200 hover:text-graphite"
          >
            Reset
          </button>
        </div>
      ) : null}

      <div className="flex flex-col gap-2">
        <label htmlFor={`${id}-search`} className={labelClass}>Search</label>
        <div className="relative">
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-graphite-muted"
            aria-hidden="true"
          />
          <Input
            id={`${id}-search`}
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search listings"
            className={cn(inputClass, "pl-10")}
          />
        </div>
      </div>

      {hideCategory ? null : (
        <div className={sectionClass}>
          <label htmlFor={`${id}-category`} className={labelClass}>Category</label>
          <div className="relative">
            <LayoutGrid
              className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-graphite-muted"
              aria-hidden="true"
            />
            <NativeSelect
              id={`${id}-category`}
              value={query.category ?? ""}
              onChange={(event) => onChange({ category: event.target.value || undefined })}
              className={cn(selectClass, "[&_select]:pl-10")}
            >
              <option value="">All categories</option>
              {categories.map((category) => (
                <option key={category._id} value={category._id}>
                  {category.name}
                  {typeof category.listingCount === "number" ? ` (${category.listingCount})` : ""}
                </option>
              ))}
            </NativeSelect>
          </div>
        </div>
      )}

      <div className={sectionClass}>
        <p className={labelClass}>Price</p>
        <div className="grid grid-cols-2 gap-2">
          {pricePresets.map((preset) => {
            const active = query.minPrice === preset.min && query.maxPrice === preset.max
            return (
              <button
                key={preset.label}
                type="button"
                aria-pressed={active}
                onClick={() =>
                  onChange({
                    minPrice: active ? undefined : preset.min?.toString(),
                    maxPrice: active ? undefined : preset.max?.toString(),
                  })
                }
                className={chipClass(active)}
              >
                {preset.label}
              </button>
            )
          })}
        </div>
        <div className="flex items-center gap-2">
          <Input
            type="number"
            min={0}
            inputMode="numeric"
            placeholder="Min ৳"
            aria-label="Minimum price"
            value={minPrice}
            onChange={(event) => setMinPrice(event.target.value)}
            aria-invalid={priceError}
            className={inputClass}
          />
          <span className="text-sm text-graphite-muted">to</span>
          <Input
            type="number"
            min={0}
            inputMode="numeric"
            placeholder="Max ৳"
            aria-label="Maximum price"
            value={maxPrice}
            onChange={(event) => setMaxPrice(event.target.value)}
            aria-invalid={priceError}
            className={inputClass}
          />
        </div>
        {priceError ? (
          <p role="alert" className="text-xs font-medium text-danger">
            Minimum price cannot be higher than maximum price.
          </p>
        ) : null}
      </div>

      <div className={sectionClass}>
        <label htmlFor={`${id}-condition`} className={labelClass}>Condition</label>
        <div className="relative">
          <Tag
            className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-graphite-muted"
            aria-hidden="true"
          />
          <NativeSelect
            id={`${id}-condition`}
            value={query.condition ?? ""}
            onChange={(event) => onChange({ condition: event.target.value || undefined })}
            className={cn(selectClass, "[&_select]:pl-10")}
          >
            {conditionOptions.map((option) => (
              <option key={option.value || "any"} value={option.value}>
                {option.value ? option.label : "Any condition"}
              </option>
            ))}
          </NativeSelect>
        </div>
      </div>

      <div className={sectionClass}>
        <label htmlFor={`${id}-location`} className={labelClass}>Location</label>
        <div className="relative">
          <MapPin
            className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-graphite-muted"
            aria-hidden="true"
          />
          <Input
            id={`${id}-location`}
            value={location}
            onChange={(event) => setLocation(event.target.value)}
            placeholder="City or area"
            className={cn(inputClass, "pl-10")}
          />
        </div>
        <div className="flex flex-wrap gap-2">
          {cities.map((city) => {
            const active = query.location?.toLowerCase() === city.toLowerCase()
            return (
              <button
                key={city}
                type="button"
                aria-pressed={active}
                onClick={() => onChange({ location: active ? undefined : city })}
                className={chipClass(active)}
              >
                {city}
              </button>
            )
          })}
        </div>
      </div>

      <Button
        type="button"
        variant="outline"
        onClick={onClear}
        className="h-11 rounded-full border-bone-300 shadow-none hover:bg-bone-200"
      >
        <RotateCcw aria-hidden="true" />
        Clear all filters
      </Button>
    </div>
  )
}
