import type { ReactNode } from "react"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { initials } from "@/lib/format"

/** Photo or initials, name and a small line below it, for people in tables. */
export function PersonCell({ image, name, detail }: { image?: string | null; name: string; detail?: ReactNode }) {
  return (
    <div className="flex min-w-0 items-center gap-3">
      <Avatar className="size-12">
        {image ? <AvatarImage src={image} alt="" /> : null}
        <AvatarFallback className="bg-ink font-display text-sm font-bold text-paper dark:bg-bone-300">
          {initials(name)}
        </AvatarFallback>
      </Avatar>
      <span className="min-w-0">
        <span className="line-clamp-1 max-w-56 font-display text-base font-bold break-all whitespace-normal">{name}</span>
        {detail ? <span className="line-clamp-1 max-w-56 text-sm break-all whitespace-normal text-graphite-muted">{detail}</span> : null}
      </span>
    </div>
  )
}
