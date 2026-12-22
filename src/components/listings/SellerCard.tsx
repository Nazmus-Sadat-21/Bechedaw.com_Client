import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Rating } from "@/components/shared/Rating"
import type { Listing } from "@/types"

export function SellerCard({ seller }: { seller: NonNullable<Listing["seller"]> }) {
  const rating = seller.avgRating ?? 0
  const count = seller.reviewCount ?? 0

  return (
    <section aria-label="Seller" className="flex items-center gap-4 rounded-2xl bg-bone-200/60 p-4">
      <Avatar className="size-14 rounded-2xl after:rounded-2xl [&>*]:rounded-2xl">
        {seller.image ? <AvatarImage src={seller.image} alt={seller.name} /> : null}
        <AvatarFallback className="bg-ignition font-display text-xl font-extrabold text-ink">
          {seller.name.charAt(0).toUpperCase()}
        </AvatarFallback>
      </Avatar>
      <div className="min-w-0">
        <p className="text-xs text-graphite-muted">Sold by</p>
        <p className="truncate font-display text-lg font-extrabold">{seller.name}</p>
        {seller.businessName ? (
          <p className="truncate text-sm text-graphite-muted">{seller.businessName}</p>
        ) : null}
        {count > 0 ? (
          <Rating value={rating} count={count} size="sm" />
        ) : (
          <p className="text-xs text-graphite-muted">No reviews yet</p>
        )}
      </div>
    </section>
  )
}
