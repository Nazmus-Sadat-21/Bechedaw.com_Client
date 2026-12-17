import type { ApiResponse, Order, OrderStatus, ShippingAddress } from "@/types"

import { api, result } from "@/services/http"
import type { PaginatedQuery } from "@/services/public"

export interface OrderQuery extends PaginatedQuery {
  status?: OrderStatus
}

export const orderService = {
  create: (payload: { listingId: string; shippingAddress: ShippingAddress }) =>
    result<Order>(api.post<ApiResponse<Order>>("/orders", payload)),

  listMine: (params: OrderQuery) =>
    result<Order[]>(api.get<ApiResponse<Order[]>>("/orders/my", { params })),

  get: (id: string) =>
    result<Order>(api.get<ApiResponse<Order>>(`/orders/${id}`)),

  cancel: (id: string) =>
    result<Order>(api.patch<ApiResponse<Order>>(`/orders/${id}/cancel`)),

  markDelivered: (id: string) =>
    result<Order>(api.patch<ApiResponse<Order>>(`/orders/${id}/deliver`)),

  markShipped: (id: string) =>
    result<Order>(api.patch<ApiResponse<Order>>(`/orders/${id}/ship`)),
}
