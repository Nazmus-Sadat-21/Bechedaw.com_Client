import type { ApiResponse, OrderStatus, ShippingAddress } from "@/types"

import { api, result } from "@/services/http"
import type { PaginatedQuery } from "@/services/public"
import { toOrder, type RawOrder } from "@/services/stats"

export interface OrderQuery extends PaginatedQuery {
  status?: OrderStatus
}

type Raw<T> = Promise<{ data: ApiResponse<T> }>

const orderResult = (request: Raw<RawOrder>) =>
  result<RawOrder>(request).then((response) => ({ ...response, data: toOrder(response.data) }))

export const ordersResult = (request: Raw<RawOrder[]>) =>
  result<RawOrder[]>(request).then((response) => ({ ...response, data: response.data.map(toOrder) }))

export const orderService = {
  create: (payload: { listingId: string; shippingAddress: ShippingAddress }) =>
    orderResult(api.post<ApiResponse<RawOrder>>("/orders", payload)),

  listMine: (params: OrderQuery) =>
    ordersResult(api.get<ApiResponse<RawOrder[]>>("/orders/my", { params })),

  get: (id: string) =>
    orderResult(api.get<ApiResponse<RawOrder>>(`/orders/${id}`)),

  cancel: (id: string) =>
    orderResult(api.patch<ApiResponse<RawOrder>>(`/orders/${id}/cancel`)),

  markDelivered: (id: string) =>
    orderResult(api.patch<ApiResponse<RawOrder>>(`/orders/${id}/deliver`)),

  markShipped: (id: string) =>
    orderResult(api.patch<ApiResponse<RawOrder>>(`/orders/${id}/ship`)),
}
