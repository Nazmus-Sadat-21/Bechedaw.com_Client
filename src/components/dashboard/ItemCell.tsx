import type { ReactNode } from "react"
import Image from "next/image"
import { ImageOff } from "lucide-react"

/** Photo, title and a small line below it, for the first cell of a table row. */
export function ItemCell({ image, title, detail }: { image?: string; title: string; detail: ReactNode }) {
  return (
    <div className="flex min-w-0 items-center gap-3">
      <span className="relative flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-bone-200 text-graphite-muted">
        {image ? (
          <Image src={image} alt="" fill sizes="56px" className="object-cover" />
        ) : (
          <ImageOff className="size-5" aria-hidden="true" />
        )}
      </span>
      <span className="min-w-0">
        <span className="line-clamp-1 max-w-64 font-display text-base font-bold whitespace-normal">{title}</span>
        <span className="text-sm text-graphite-muted">{detail}</span>
      </span>
    </div>
  )
}
