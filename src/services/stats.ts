import type { AdminStats, ListingStatus, Order, Review, SellerStats, UserStats } from "@/types"

/**
 * Raw stats payloads as the server sends them (server: modules/stats/stats.service.ts),
 * plus the mapping to the shapes the dashboards render.
 */
type Month<T extends string> = { month: string } & Record<T, number>

/** Orders keep a snapshot of the listing instead of a `listing` object. */
export type RawOrder = Omit<Order, "listing"> & {
  listing?: Order["listing"]
  listingId: string
  listingSnapshot?: { title: string; image?: string; price: number }
}

export interface RawAdminStats {
  totals: {
    users: number
    sellersPending: number
    sellersApproved: number
    orders: number
    revenue: number
    listings: Record<Exclude<ListingStatus, "active">, number>
  }
  monthlyListings: Month<"count">[]
  monthlyOrders: Month<"orders" | "revenue">[]
  popularCategories: { _id: string; name: string; listings: number; sold: number }[]
  pendingSellerApplications: number
  approvalTrend: Month<"approved" | "rejected">[]
}

export interface RawSellerStats {
  listingDistribution: Record<"approved" | "pending" | "sold", number>
  ordersReceived: number
  revenue: number
  pendingShipments: number
  monthlyRevenue: Month<"revenue" | "orders">[]
  recentOrders: RawOrder[]
}

export interface RawUserStats {
  totalOrders: number
  totalSpent: number
  wishlistCount: number
  recentOrders: RawOrder[]
  recentReviews: Review[]
  monthlySpending: Month<"total" | "orders">[]
}

/** Stats endpoints return stored orders, which carry a listing snapshot instead of `listing`. */
export function toOrder({ listingId, listingSnapshot, ...order }: RawOrder): Order {
  return {
    ...order,
    listing: order.listing ?? {
      _id: listingId,
      title: listingSnapshot?.title ?? "Removed listing",
      images: listingSnapshot?.image ? [listingSnapshot.image] : [],
      price: listingSnapshot?.price ?? order.amount,
    },
  }
}

export function toAdminStats(raw: RawAdminStats): AdminStats {
  const { listings, sellersPending, sellersApproved, ...totals } = raw.totals
  return {
    totals: {
      ...totals,
      sellersPending,
      sellersApproved,
      sellers: sellersPending + sellersApproved,
      listings: Object.values(listings).reduce((sum, n) => sum + n, 0),
    },
    listingStatusDistribution: listings,
    monthlyListingTrend: raw.monthlyListings,
    monthlyRevenue: raw.monthlyOrders.map(({ month, revenue }) => ({ month, amount: revenue })),
    monthlyOrderTrend: raw.monthlyOrders.map(({ month, orders }) => ({ month, count: orders })),
    popularCategories: raw.popularCategories.map((c) => ({ name: c.name, count: c.listings })),
    applicationApprovalTrend: raw.approvalTrend.map(({ month, approved }) => ({ month, count: approved })),
  }
}

export function toSellerStats(raw: RawSellerStats): SellerStats {
  return {
    listingCounts: raw.listingDistribution,
    ordersReceived: raw.ordersReceived,
    revenue: raw.revenue,
    pendingShipments: raw.pendingShipments,
    monthlyRevenue: raw.monthlyRevenue.map(({ month, revenue }) => ({ month, amount: revenue })),
    recentOrders: raw.recentOrders.map(toOrder),
  }
}

export function toUserStats({ monthlySpending, recentOrders, ...raw }: RawUserStats): UserStats {
  return {
    ...raw,
    recentOrders: recentOrders.map(toOrder),
    spendingChart: monthlySpending.map(({ month, total }) => ({ month, amount: total })),
  }
}
