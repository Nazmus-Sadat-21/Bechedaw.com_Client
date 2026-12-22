import type {
  ApiResponse,
  Listing,
  ListingInput,
  ListingStatus,
  Payment,
} from "@/types"

import { api, result } from "@/services/http"
import { ordersResult } from "@/services/orders"
import type { RawOrder } from "@/services/stats"
import type { PaginatedQuery } from "@/services/public"
import { toSellerStats, type RawSellerStats } from "@/services/stats"

export interface SellerListingQuery extends PaginatedQuery {
  status?: ListingStatus
  search?: string
}

export const sellerService = {
  getStats: () =>
    result<RawSellerStats>(api.get<ApiResponse<RawSellerStats>>("/seller/stats")).then((response) => ({
      ...response,
      data: toSellerStats(response.data),
    })),

  getListings: (params: SellerListingQuery) =>
    result<Listing[]>(api.get<ApiResponse<Listing[]>>("/seller/listings", { params })),

  createListing: (payload: ListingInput) =>
    result<Listing>(api.post<ApiResponse<Listing>>("/listings", payload)),

  updateListing: (id: string, payload: Partial<ListingInput>) =>
    result<Listing>(api.patch<ApiResponse<Listing>>(`/listings/${id}`, payload)),

  deleteListing: (id: string) =>
    result<{ success: boolean }>(
      api.delete<ApiResponse<{ success: boolean }>>(`/listings/${id}`)
    ),

  getSales: (params: PaginatedQuery) =>
    ordersResult(api.get<ApiResponse<RawOrder[]>>("/seller/sales", { params })),

  getPayments: (params: PaginatedQuery) =>
    result<Payment[]>(api.get<ApiResponse<Payment[]>>("/seller/payments", { params })),
}
