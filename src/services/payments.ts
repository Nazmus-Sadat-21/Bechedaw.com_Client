import type { ApiResponse, Payment } from "@/types"

import { api, result } from "@/services/http"

export const paymentService = {
  createCheckoutSession: (orderId: string) =>
    result<{ url: string }>(
      api.post<ApiResponse<{ url: string }>>("/payments/checkout-session", { orderId })
    ),

  listMine: () =>
    result<Payment[]>(api.get<ApiResponse<Payment[]>>("/payments/my")),

  getReceipt: (orderId: string) =>
    result<{ url: string }>(
      api.get<ApiResponse<{ url: string }>>(`/payments/${orderId}/receipt`)
    ),
}
