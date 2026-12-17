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
  onNavigate?: () => void
}

export function SearchBar({
  defaultValue = "",
  className,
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
    <form onSubmit={handleSubmit} className={cn("flex items-center gap-2", className)}>
      <div className="relative flex-1">
        <Search
          className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-graphite-muted"
          aria-hidden="true"
        />
        <Input
          type="search"
          name="search"
          value={value}
          onChange={(event) => setValue(event.target.value)}
          placeholder="Search listings..."
          aria-label="Search listings"
          className="pl-9"
        />
      </div>
      <Button type="submit" size="icon" aria-label="Submit search">
        <Search aria-hidden="true" />
      </Button>
    </form>
  )
}
