import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Rating } from "@/components/shared/Rating"
import type { Listing } from "@/types"

export function SellerCard({ seller }: { seller: NonNullable<Listing["seller"]> }) {
  const rating = seller.avgRating ?? 0
  const count = seller.reviewCount ?? 0

  return (
    <section aria-label="Seller" className="flex items-center gap-4 rounded-xl border border-bone-300 bg-bone-50 p-4">
      <Avatar className="size-14">
        {seller.image ? <AvatarImage src={seller.image} alt={seller.name} /> : null}
        <AvatarFallback className="bg-ignition font-bold text-graphite">
          {seller.name.charAt(0).toUpperCase()}
        </AvatarFallback>
      </Avatar>
      <div className="min-w-0">
        <p className="mono-label text-graphite-muted">Sold by</p>
        <p className="truncate text-base font-bold">{seller.name}</p>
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
