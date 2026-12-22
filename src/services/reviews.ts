import type { ApiResponse, Review } from "@/types"

import { api, result } from "@/services/http"

export interface ReviewInput {
  orderId: string
  rating: 1 | 2 | 3 | 4 | 5
  comment: string
}

export const reviewService = {
  create: (payload: ReviewInput) =>
    result<Review>(api.post<ApiResponse<Review>>("/reviews", payload)),

  listMine: () =>
    result<Review[]>(api.get<ApiResponse<Review[]>>("/reviews/my", { params: { limit: 50 } })),
}
