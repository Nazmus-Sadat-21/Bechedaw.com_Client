import Image from "next/image"
import Link from "next/link"
import { ArrowUpRight, MapPin } from "lucide-react"

import { WishlistButton } from "@/components/listings/WishlistButton"
import { ConditionBadge } from "@/components/shared/ConditionBadge"
import { SwingTag } from "@/components/shared/SwingTag"
import { Card } from "@/components/ui/card"
import { cn } from "@/lib/utils"
import type { Listing } from "@/types"

const imageSizes = "(min-width: 1280px) 25vw, (min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"

export function ListingCard({ listing, eager = false }: { listing: Listing; eager?: boolean }) {
  const [image, secondImage] = listing.images ?? []

  return (
    <Card className="relative gap-0 rounded-3xl border-bone-300 p-2 hover:translate-y-0 hover:border-graphite/40">
      <div className="relative aspect-[5/4] w-full overflow-hidden rounded-2xl bg-bone-200">
        {image ? (
          <Image
            src={image}
            alt={listing.title}
            fill
            loading={eager ? "eager" : "lazy"}
            sizes={imageSizes}
            className="object-cover transition-transform duration-500 ease-out group-hover/card:scale-105 motion-reduce:transform-none"
          />
        ) : null}
        {secondImage ? (
          <Image
            src={secondImage}
            alt=""
            fill
            sizes={imageSizes}
            className="object-cover opacity-0 transition-opacity duration-300 group-hover/card:opacity-100"
          />
        ) : null}
        <ConditionBadge
          condition={listing.condition}
          className="absolute top-3 left-3 rounded-full border-transparent bg-bone-50 text-graphite"
        />
        <WishlistButton listingId={listing._id} className="absolute top-2 right-2 z-10 size-10" />
        <SwingTag value={listing.price} className="absolute bottom-3 left-3 text-lg" />
      </div>

      <div className="flex flex-1 flex-col gap-1.5 px-2 pt-4 pb-2">
        <h3 className="line-clamp-1 text-lg leading-snug font-extrabold md:text-lg">{listing.title}</h3>
        <p className="line-clamp-2 min-h-10 text-sm text-graphite-muted">{listing.description}</p>
        <div className="mt-2 flex items-center justify-between gap-3 text-xs text-graphite-muted">
          {listing.category ? <span className="truncate font-semibold">{listing.category.name}</span> : <span />}
          <span className="flex min-w-0 items-center gap-1">
            <MapPin className="size-3.5 shrink-0" aria-hidden="true" />
            <span className="truncate">{listing.location}</span>
          </span>
        </div>
        {/* The stretched link makes the whole card clickable. */}
        <Link
          href={`/listings/${listing._id}`}
          aria-label={`View details: ${listing.title}`}
          className={cn(
            "mt-auto flex h-11 items-center justify-between rounded-xl bg-bone-200/70 pr-1.5 pl-4 text-sm font-semibold text-graphite transition-colors",
            "group-hover/card:bg-graphite group-hover/card:text-bone after:absolute after:inset-0 after:rounded-3xl focus-visible:outline-none focus-visible:after:ring-2 focus-visible:after:ring-ignition"
          )}
        >
          View details
          <span className="flex size-8 items-center justify-center rounded-lg bg-ignition text-ink">
            <ArrowUpRight className="size-4" aria-hidden="true" />
          </span>
        </Link>
      </div>
    </Card>
  )
}
