import type { ApiResponse, SellerApplication } from "@/types"

import { api, result } from "@/services/http"

export interface SellerApplicationInput {
  businessName: string
  businessDescription: string
  nidOrDocument: string
}

export const sellerApplicationService = {
  submit: (payload: SellerApplicationInput) =>
    result<SellerApplication>(
      api.post<ApiResponse<SellerApplication>>("/seller-applications", payload)
    ),

  getMine: () =>
    result<SellerApplication | null>(
      api.get<ApiResponse<SellerApplication | null>>("/seller-applications/my")
    ),
}
