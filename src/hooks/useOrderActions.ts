"use client"

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"

import { apiError } from "@/lib/api"
import { orderService } from "@/services/orders"
import { paymentService } from "@/services/payments"
import { reviewService } from "@/services/reviews"

/** Buyer actions shared by the orders table and the order page. */
export function useOrderActions(id: string) {
  const queryClient = useQueryClient()
  const refresh = () => {
    queryClient.invalidateQueries({ queryKey: ["orders"] })
    queryClient.invalidateQueries({ queryKey: ["users", "me", "stats"] })
  }

  const cancel = useMutation({
    mutationFn: () => orderService.cancel(id),
    onSuccess: () => { toast.success("Order cancelled"); refresh() },
    onError: (e) => toast.error(apiError(e)),
  })
  const receipt = useMutation({
    mutationFn: () => paymentService.getReceipt(id),
    onSuccess: ({ data }) => window.open(data.url, "_blank", "noopener"),
    onError: (e) => toast.error(apiError(e, "Receipt is not available yet")),
  })

  return { cancel, receipt, refresh }
}

/** Order ids the buyer has already reviewed; the orders API does not include this. */
export function useReviewedOrders() {
  const { data, isSuccess } = useQuery({
    queryKey: ["reviews", "mine"],
    queryFn: async () => (await reviewService.listMine()).data,
  })
  return { ready: isSuccess, has: (orderId: string) => (data ?? []).some((review) => review.orderId === orderId) }
}
