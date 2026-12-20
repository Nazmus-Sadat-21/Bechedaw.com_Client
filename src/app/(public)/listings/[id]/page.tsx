import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { Eye, MapPin } from "lucide-react"

import { BuyNowButton } from "@/components/listings/BuyNowButton"
import { CheckoutNotice } from "@/components/listings/CheckoutNotice"
import { Gallery } from "@/components/listings/Gallery"
import { RelatedListings } from "@/components/listings/RelatedListings"
import { WishlistButton } from "@/components/listings/WishlistButton"
import { SellerCard } from "@/components/listings/SellerCard"
import { SellerReviews } from "@/components/listings/SellerReviews"
import { ConditionBadge } from "@/components/shared/ConditionBadge"
import { Container } from "@/components/shared/Container"
import { PriceTag } from "@/components/shared/PriceTag"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import { formatDate } from "@/lib/format"
import { serverGet } from "@/lib/server-api"
import type { Listing, Review } from "@/types"

type Props = {
  params: Promise<{ id: string }>
  searchParams?: Promise<{ checkout?: string | string[] }>
}

async function loadListing(id: string) {
  const response = await serverGet<Listing>(`/listings/${encodeURIComponent(id)}`).catch(() => undefined)
  return response === undefined ? undefined : response?.data ?? null
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params
  const listing = await loadListing(id)
  if (!listing) return { title: "Listing not found" }

  const description = listing.description.slice(0, 160)
  return {
    title: listing.title,
    description,
    openGraph: {
      title: listing.title,
      description,
      images: listing.images?.[0] ? [listing.images[0]] : undefined,
    },
  }
}

export default async function ListingDetailsPage({ params, searchParams }: Props) {
  const { id } = await params
  const query = searchParams ? await searchParams : {}
  const notice = Array.isArray(query.checkout) ? query.checkout[0] : query.checkout
  const listing = await loadListing(id)

  if (listing === undefined) throw new Error("Could not load this listing")
  if (listing === null || !["approved", "active", "sold"].includes(listing.status)) notFound()

  const [reviewsRes, relatedRes] = await Promise.all([
    listing.seller
      ? serverGet<Review[]>(`/reviews/seller/${encodeURIComponent(listing.seller._id)}`, { limit: 6 }).catch(() => null)
      : null,
    listing.categoryId
      ? serverGet<Listing[]>("/listings", { category: listing.categoryId, limit: 5 }).catch(() => null)
      : null,
  ])
  const reviews = reviewsRes?.data ?? []
  const related = (relatedRes?.data ?? []).filter((item) => item._id !== listing._id).slice(0, 4)

  return (
    <main className="py-8">
      <CheckoutNotice listingId={id} notice={notice} />
      <Container className="flex flex-col gap-8">
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink render={<Link href="/" />}>Home</BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbLink render={<Link href="/listings" />}>Listings</BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage className="max-w-48 truncate">{listing.title}</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>

        <div className="grid gap-8 lg:grid-cols-2">
          <Gallery images={listing.images ?? []} title={listing.title} />

          <div className="flex flex-col gap-5">
            <div className="flex flex-wrap items-center gap-2">
              <ConditionBadge condition={listing.condition} />
              {listing.category ? (
                <Link
                  href={`/categories/${listing.category._id}`}
                  className="mono-label text-graphite-muted underline decoration-ignition underline-offset-4"
                >
                  {listing.category.name}
                </Link>
              ) : null}
            </div>
            <h1 className="text-3xl font-black tracking-[-0.03em] md:text-4xl">{listing.title}</h1>
            <PriceTag value={listing.price} size="lg" />
            <ul className="flex flex-wrap gap-x-5 gap-y-1 text-sm text-graphite-muted">
              <li className="flex items-center gap-1.5">
                <MapPin className="size-4" aria-hidden="true" />
                {listing.location}
              </li>
              <li>Posted {formatDate(listing.createdAt)}</li>
              <li className="flex items-center gap-1.5">
                <Eye className="size-4" aria-hidden="true" />
                {listing.views} views
              </li>
            </ul>
            <div>
              <h2 className="mb-2 text-lg">Description</h2>
              <p className="text-sm leading-relaxed whitespace-pre-line text-graphite-muted md:text-base">
                {listing.description}
              </p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row">
              <div className="flex-1">
                <BuyNowButton listing={listing} />
              </div>
              <WishlistButton listingId={listing._id} showLabel />
            </div>
            {listing.seller ? <SellerCard seller={listing.seller} /> : null}
          </div>
        </div>

        <SellerReviews reviews={reviews} />
        <RelatedListings listings={related} />
      </Container>
    </main>
  )
}
