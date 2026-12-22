import type { Metadata } from "next"

import Link from "next/link"
import { Plus } from "lucide-react"

import { DashboardPageHeader } from "@/components/dashboard/DashboardPageHeader"
import { SellerListings } from "@/components/seller/SellerListings"
import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

export const metadata: Metadata = { title: "My Listings" }

export default function SellerListingsPage() {
  return (
    <>
      <DashboardPageHeader
        title="My Listings"
        description="Manage everything you have put up for sale."
        actions={<Link href="/dashboard/seller/listings/create" className={cn(buttonVariants({ size: "lg" }), "rounded-full")}><Plus aria-hidden="true" /> Create listing</Link>}
      />
      <SellerListings />
    </>
  )
}
