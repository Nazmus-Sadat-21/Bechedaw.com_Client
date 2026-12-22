import {
  type AiChatResponse,
  type ApiResponse,
  type Category,
  type ChatMessage,
  type Condition,
  type ContactPayload,
  type Listing,
  type PublicStats,
  type Review,
} from "@/types"

import { api, result } from "@/services/http"

export interface ListingQuery {
  search?: string
  category?: string
  minPrice?: number
  maxPrice?: number
  condition?: Condition
  location?: string
  sort?: "newest" | "price_asc" | "price_desc" | "popular"
  page?: number
  limit?: number
}

export interface PaginatedQuery {
  page?: number
  limit?: number
}

export const publicService = {
  getCategories: (active = true) =>
    result<Category[]>(api.get<ApiResponse<Category[]>>("/categories", {
        params: { active },
        // Inactive categories are admin-only, so that variant still needs the token.
        skipAuth: active,
      })),

  getListings: (params: ListingQuery) =>
    result<Listing[]>(api.get<ApiResponse<Listing[]>>("/listings", { params, skipAuth: true })),

  getFeaturedListings: (limit = 8) =>
    result<Listing[]>(api.get<ApiResponse<Listing[]>>("/listings/featured", { params: { limit }, skipAuth: true })),

  getListing: (id: string) =>
    result<Listing>(api.get<ApiResponse<Listing>>(`/listings/${id}`)),

  getSellerReviews: (sellerId: string, params: PaginatedQuery) =>
    result<Review[]>(api.get<ApiResponse<Review[]>>(`/reviews/seller/${sellerId}`, { params, skipAuth: true })),

  getTestimonials: (limit = 6) =>
    result<Review[]>(api.get<ApiResponse<Review[]>>("/reviews/testimonials", { params: { limit }, skipAuth: true })),

  getStats: () =>
    result<PublicStats>(api.get<ApiResponse<PublicStats>>("/stats/public", { skipAuth: true })),

  chat: (payload: { message: string; history: ChatMessage[] }) =>
    result<AiChatResponse>(api.post<ApiResponse<AiChatResponse>>("/ai/chat", payload)),

  contact: (payload: ContactPayload) =>
    result<{ success: boolean }>(api.post<ApiResponse<{ success: boolean }>>("/contact", payload)),
}
