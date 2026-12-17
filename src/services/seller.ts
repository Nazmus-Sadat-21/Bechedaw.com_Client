import type {
  ApiResponse,
  Listing,
  ListingInput,
  ListingStatus,
  Order,
  Payment,
  SellerStats,
} from "@/types"

import { api, result } from "@/services/http"
import type { PaginatedQuery } from "@/services/public"

export interface SellerListingQuery extends PaginatedQuery {
  status?: ListingStatus
  search?: string
}

export const sellerService = {
  getStats: () =>
    result<SellerStats>(api.get<ApiResponse<SellerStats>>("/seller/stats")),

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
    result<Order[]>(api.get<ApiResponse<Order[]>>("/seller/sales", { params })),

  getPayments: (params: PaginatedQuery) =>
    result<Payment[]>(api.get<ApiResponse<Payment[]>>("/seller/payments", { params })),
}
