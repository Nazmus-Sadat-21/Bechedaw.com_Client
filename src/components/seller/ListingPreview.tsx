/* eslint-disable @next/next/no-img-element */
import { ImagePlus, MapPin } from "lucide-react"

import { ConditionBadge } from "@/components/shared/ConditionBadge"
import { SwingTag } from "@/components/shared/SwingTag"
import type { Condition } from "@/types"

interface ListingPreviewProps {
  title?: string
  description?: string
  price?: number
  category?: string
  condition: Condition
  location?: string
  image?: string
}

/** How the listing will look on the shelf, updated while the seller types. */
export function ListingPreview({ title, description, price, category, condition, location, image }: ListingPreviewProps) {
  return (
    <div className="relative overflow-hidden rounded-[2rem] border border-ink-600/60 bg-ink p-6 text-paper">
      <span aria-hidden="true" className="absolute -right-20 -bottom-24 size-72 rounded-full bg-ignition" />
      <h2 className="relative text-xl text-paper md:text-xl">On the shelf</h2>
      <p className="relative mt-1 text-sm text-paper/70">This is what buyers will see.</p>
      <div className="relative mx-auto mt-5 max-w-sm rounded-3xl bg-bone-50 p-2 text-graphite shadow-2xl">
        <div className="relative flex aspect-[5/4] items-center justify-center overflow-hidden rounded-2xl bg-bone-200 text-graphite-muted">
          {image ? (
            <img src={image} alt="" className="size-full object-cover" />
          ) : (
            <span className="flex flex-col items-center gap-2 text-sm">
              <ImagePlus className="size-7" aria-hidden="true" />
              Your cover photo
            </span>
          )}
          <ConditionBadge
            condition={condition}
            className="absolute top-3 left-3 rounded-full border-transparent bg-bone-50 text-graphite"
          />
          {price && price > 0 ? <SwingTag value={price} className="absolute bottom-3 left-3 text-lg" /> : null}
        </div>
        <div className="px-2 pt-4 pb-3">
          <p className="line-clamp-1 font-display text-lg font-extrabold break-all">{title || "Your title"}</p>
          <p className="mt-1 line-clamp-2 min-h-10 text-sm break-words text-graphite-muted">
            {description || "Your description starts here."}
          </p>
          <p className="mt-3 flex items-center justify-between gap-3 text-xs text-graphite-muted">
            <span className="truncate font-semibold">{category || "Category"}</span>
            <span className="flex min-w-0 items-center gap-1">
              <MapPin className="size-3.5 shrink-0" aria-hidden="true" />
              <span className="truncate">{location || "Location"}</span>
            </span>
          </p>
        </div>
      </div>
    </div>
  )
}
