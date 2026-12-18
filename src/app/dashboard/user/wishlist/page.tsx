import { DashboardPageHeader } from "@/components/dashboard/DashboardPageHeader"
import { WishlistGrid } from "@/components/dashboard/WishlistGrid"

export default function UserWishlistPage() {
  return (
    <>
      <DashboardPageHeader title="Wishlist" description="Listings you have saved for later." />
      <WishlistGrid />
    </>
  )
}
