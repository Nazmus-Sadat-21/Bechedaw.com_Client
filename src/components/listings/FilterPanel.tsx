"use client"

import * as React from "react"
import Image from "next/image"
import { LayoutGrid, MapPin, Search } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { categoryImage } from "@/config/images"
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
  onChange: (patch: Record<string, string | undefined>) => void
  onClear: () => void
}

const pricePresets = [
  { label: "Under ৳5,000", min: undefined, max: 5000 },
  { label: "৳5,000 to 20,000", min: 5000, max: 20000 },
  { label: "৳20,000 to 50,000", min: 20000, max: 50000 },
  { label: "Over ৳50,000", min: 50000, max: undefined },
]
const cities = ["Dhaka", "Chattogram", "Sylhet", "Rajshahi", "Khulna"]

const titleClass = "font-display text-base font-extrabold"
const inputClass = "h-11 rounded-xl"
const chipClass = (active: boolean) =>
  cn(
    "cursor-pointer rounded-full border px-3 py-1.5 text-sm font-medium transition-colors has-focus-visible:ring-2 has-focus-visible:ring-ignition",
    active ? "border-graphite bg-graphite text-bone" : "border-bone-300 hover:border-graphite"
  )
const sectionClass = "flex flex-col gap-3 border-t border-dashed border-bone-300 pt-5"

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

  const id = React.useId()
  const categoryOptions = [{ _id: "", name: "All categories" } as Category, ...categories]

  return (
    <div className="flex flex-col gap-5">
      <div className="relative">
        <Search
          className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-graphite-muted"
          aria-hidden="true"
        />
        <Input
          type="search"
          aria-label="Search listings"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search listings"
          className={cn(inputClass, "pl-10")}
        />
      </div>

      {hideCategory ? null : (
        <fieldset className="border-t border-dashed border-bone-300 pt-5">
          <legend className="sr-only">Category</legend>
          <p aria-hidden="true" className={titleClass}>Category</p>
          <div className="mt-3 flex flex-col gap-0.5">
            {categoryOptions.map((category) => {
              const active = (query.category ?? "") === category._id
              const image = category._id ? categoryImage(category) : null
              return (
                <label
                  key={category._id || "all"}
                  className={cn(
                    "-mx-2 flex cursor-pointer items-center gap-3 rounded-xl p-1.5 pr-3 text-sm font-medium transition-colors has-focus-visible:ring-2 has-focus-visible:ring-ignition",
                    active ? "bg-ignition text-ink" : "hover:bg-bone-200"
                  )}
                >
                  <input
                    type="radio"
                    name={`${id}-category`}
                    value={category._id}
                    checked={active}
                    onChange={() => onChange({ category: category._id || undefined })}
                    className="sr-only"
                  />
                  <span className="relative flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-ink text-paper">
                    {image ? (
                      <Image src={image} alt="" fill sizes="36px" className="object-cover" />
                    ) : (
                      <LayoutGrid className="size-4" aria-hidden="true" />
                    )}
                  </span>
                  <span className="min-w-0 flex-1 truncate">{category.name}</span>
                  {typeof category.listingCount === "number" ? (
                    <span className={cn("text-xs tabular-nums", active ? "text-ink" : "text-graphite-muted")}>
                      {category.listingCount}
                    </span>
                  ) : null}
                </label>
              )
            })}
          </div>
        </fieldset>
      )}

      <div className={sectionClass}>
        <p className={titleClass}>Price</p>
        <div className="flex flex-wrap gap-2">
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
          <p role="alert" className="text-xs text-danger">
            Minimum price cannot be higher than maximum price.
          </p>
        ) : null}
      </div>

      <fieldset className="border-t border-dashed border-bone-300 pt-5">
        <legend className="sr-only">Condition</legend>
        <p aria-hidden="true" className={titleClass}>Condition</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {conditionOptions.map((option) => {
            const active = (query.condition ?? "") === option.value
            return (
              <label key={option.value || "any"} className={chipClass(active)}>
                <input
                  type="radio"
                  name={`${id}-condition`}
                  value={option.value}
                  checked={active}
                  onChange={() => onChange({ condition: option.value || undefined })}
                  className="sr-only"
                />
                {option.label}
              </label>
            )
          })}
        </div>
      </fieldset>

      <div className={sectionClass}>
        <p className={titleClass}>Location</p>
        <div className="relative">
          <MapPin
            className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-graphite-muted"
            aria-hidden="true"
          />
          <Input
            aria-label="Location"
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

      <Button type="button" variant="outline" onClick={onClear} className="h-11 rounded-full shadow-none">
        Clear all filters
      </Button>
    </div>
  )
}
