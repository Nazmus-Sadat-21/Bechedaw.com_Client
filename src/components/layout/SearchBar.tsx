"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { Search } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"

interface SearchBarProps {
  defaultValue?: string
  className?: string
  size?: "default" | "lg"
  onNavigate?: () => void
}

export function SearchBar({
  defaultValue = "",
  className,
  size = "default",
  onNavigate,
}: SearchBarProps) {
  const router = useRouter()
  const [value, setValue] = React.useState(defaultValue)

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const query = value.trim()
    router.push(query ? `/listings?search=${encodeURIComponent(query)}` : "/listings")
    onNavigate?.()
  }

  return (
    <form onSubmit={handleSubmit} className={cn(
        "relative flex items-center rounded-full border border-bone-300 bg-bone-50 transition-colors focus-within:border-ignition",
        size === "lg" ? "h-15 pr-1.5" : "h-11 pr-1",
        className
      )}>
      <div className="relative h-full min-w-0 flex-1">
        <Search
          className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-graphite-muted"
          aria-hidden="true"
        />
        <Input
          type="search"
          name="search"
          value={value}
          onChange={(event) => setValue(event.target.value)}
          placeholder={size === "lg" ? "Guitar, sofa…" : "Search listings"}
          aria-label="Search listings"
          className={cn(
            "h-full rounded-full border-0 bg-transparent pl-10 shadow-none focus-visible:ring-0 dark:bg-transparent",
            size === "lg" && "text-base md:text-base"
          )}
        />
      </div>
      {size === "lg" ? (
        <Button type="submit" className="h-12 rounded-full px-5 sm:px-7">
          Search
        </Button>
      ) : (
        <Button type="submit" size="icon-sm" aria-label="Submit search" className="rounded-full">
          <Search aria-hidden="true" />
        </Button>
      )}
    </form>
  )
}
