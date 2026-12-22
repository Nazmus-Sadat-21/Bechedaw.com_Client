"use client"

import * as React from "react"
import { Search } from "lucide-react"

import { Input } from "@/components/ui/input"
import { NativeSelect } from "@/components/ui/native-select"

export interface FilterSelect {
  key: string
  label: string
  value: string
  options: { value: string; label: string }[]
  onChange: (value: string) => void
}

/** Debounced search box + native selects. Parent owns the committed values. */
export function FilterBar({
  search,
  onSearch,
  placeholder = "Search...",
  selects = [],
  children,
}: {
  search?: string
  onSearch?: (value: string) => void
  placeholder?: string
  selects?: FilterSelect[]
  children?: React.ReactNode
}) {
  const [text, setText] = React.useState(search ?? "")

  React.useEffect(() => {
    if (!onSearch) return
    const id = setTimeout(() => {
      if (text !== (search ?? "")) onSearch(text)
    }, 400)
    return () => clearTimeout(id)
  }, [text, search, onSearch])

  return (
    <div className="flex flex-wrap items-center gap-2">
      {onSearch ? (
        <div className="relative min-w-52 flex-1 sm:max-w-72">
          <Search
            className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-graphite-muted"
            aria-hidden="true"
          />
          <Input
            value={text}
            onChange={(event) => setText(event.target.value)}
            placeholder={placeholder}
            aria-label={placeholder}
            className="h-11 rounded-full pl-10"
          />
        </div>
      ) : null}
      {selects.map((select) => (
        <NativeSelect
          key={select.key}
          aria-label={select.label}
          value={select.value}
          className="[&_select]:h-11 [&_select]:rounded-full [&_select]:bg-bone-50 [&_select]:pl-4 [&_select]:font-semibold"
          onChange={(event) => select.onChange(event.target.value)}
        >
          {select.options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </NativeSelect>
      ))}
      {children}
    </div>
  )
}
