import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { CalendarDays, Eye, MapPin, ShieldCheck, Sparkles } from "lucide-react"

import { BuyNowButton } from "@/components/listings/BuyNowButton"
import { CheckoutNotice } from "@/components/listings/CheckoutNotice"
import { Gallery } from "@/components/listings/Gallery"
import { RelatedListings } from "@/components/listings/RelatedListings"
import { WishlistButton } from "@/components/listings/WishlistButton"
import { SellerCard } from "@/components/listings/SellerCard"
import { SellerReviews } from "@/components/listings/SellerReviews"
import { conditionLabels } from "@/components/shared/ConditionBadge"
import { Container } from "@/components/shared/Container"
import { SwingTag } from "@/components/shared/SwingTag"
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

  const facts = [
    { icon: Sparkles, label: "Condition", value: conditionLabels[listing.condition] ?? listing.condition },
    { icon: MapPin, label: "Location", value: listing.location },
    { icon: CalendarDays, label: "Posted", value: formatDate(listing.createdAt) },
    { icon: Eye, label: "Views", value: String(listing.views) },
  ]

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

        <div className="grid gap-8 lg:grid-cols-12 lg:grid-rows-[auto_1fr] lg:gap-x-10">
          <div className="min-w-0 lg:col-span-7">
            <Gallery images={listing.images ?? []} title={listing.title} sold={listing.status === "sold"} />
          </div>

          <div className="min-w-0 lg:col-span-5 lg:row-span-2">
            <div className="flex flex-col gap-6 rounded-[2rem] border border-bone-300 bg-bone-50 p-5 shadow-brand sm:p-8 lg:sticky lg:top-24">
              <div>
                {listing.category ? (
                  <Link
                    href={`/categories/${listing.category._id}`}
                    className="font-semibold text-graphite-muted underline decoration-ignition decoration-2 underline-offset-4 hover:text-graphite"
                  >
                    {listing.category.name}
                  </Link>
                ) : null}
                <h1 className="display-wide mt-3 text-3xl break-words sm:text-4xl md:text-4xl lg:text-4xl">
                  {listing.title}
                </h1>
              </div>

              <SwingTag
                value={listing.price}
                className="origin-[1.15rem_50%] -rotate-2 self-start py-3 pr-6 text-3xl sm:text-4xl"
              />

              <dl className="grid grid-cols-2 gap-x-4 gap-y-5 border-y border-dashed border-bone-300 py-5">
                {facts.map(({ icon: Icon, label, value }) => (
                  <div key={label} className="flex min-w-0 items-center gap-3">
                    <Icon className="size-5 shrink-0 text-ignition" aria-hidden="true" />
                    <div className="min-w-0">
                      <dt className="text-xs text-graphite-muted">{label}</dt>
                      <dd className="text-sm font-semibold break-words sm:text-base">{value}</dd>
                    </div>
                  </div>
                ))}
              </dl>

              <div className="flex flex-col gap-3">
                <BuyNowButton listing={listing} />
                <WishlistButton
                  listingId={listing._id}
                  showLabel
                  className="h-14 rounded-full border border-bone-300 shadow-none"
                />
                <p className="flex items-center justify-center gap-2 text-sm text-graphite-muted">
                  <ShieldCheck className="size-4 shrink-0" aria-hidden="true" />
                  Secure payment through Stripe
                </p>
              </div>

              {listing.seller ? <SellerCard seller={listing.seller} /> : null}
            </div>
          </div>

          <section aria-labelledby="about-item" className="min-w-0 lg:col-span-7">
            <h2 id="about-item" className="text-2xl md:text-3xl">
              About this item
            </h2>
            <p className="mt-4 max-w-prose text-base leading-relaxed whitespace-pre-line text-graphite-muted md:text-lg">
              {listing.description}
            </p>
          </section>
        </div>

        <SellerReviews reviews={reviews} seller={listing.seller} />
        <RelatedListings listings={related} />
      </Container>
    </main>
  )
}
