import type { ApiResponse, Listing } from "@/types"

import { api, result } from "@/services/http"

export const wishlistService = {
  list: () => result<Listing[]>(api.get<ApiResponse<Listing[]>>("/wishlist")),

  add: (listingId: string) =>
    result<{ listingId: string }>(
      api.post<ApiResponse<{ listingId: string }>>(`/wishlist/${listingId}`)
    ),

  remove: (listingId: string) =>
    result<{ listingId: string }>(
      api.delete<ApiResponse<{ listingId: string }>>(`/wishlist/${listingId}`)
    ),
}
