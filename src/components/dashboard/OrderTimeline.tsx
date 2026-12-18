import { Check, X } from "lucide-react"

import { humanizeStatus } from "@/components/shared/StatusBadge"
import { formatDate } from "@/lib/format"
import { cn } from "@/lib/utils"
import type { Order, OrderStatus } from "@/types"

const steps: OrderStatus[] = ["pending", "confirmed", "shipped", "delivered"]

export function OrderTimeline({ order }: { order: Order }) {
  const closed = order.status === "cancelled" || order.status === "refunded"
  const reached = (status: OrderStatus) => order.timeline?.find((entry) => entry.status === status)?.at
  const currentIndex = steps.indexOf(order.status)

  return (
    <ol className="flex flex-col gap-4 sm:flex-row sm:gap-0" aria-label="Order progress">
      {steps.map((step, index) => {
        const done = !closed && index <= currentIndex
        const at = reached(step)
        return (
          <li key={step} className="flex flex-1 items-center gap-3 sm:flex-col sm:gap-2 sm:text-center">
            <span
              className={cn(
                "flex size-8 shrink-0 items-center justify-center rounded-full border text-xs font-bold",
                done ? "border-ignition bg-ignition text-ink" : "border-bone-300 bg-bone-50 text-graphite-muted"
              )}
            >
              {done ? <Check className="size-4" aria-hidden="true" /> : index + 1}
            </span>
            <span className="flex flex-col">
              <span className={cn("text-sm font-semibold", !done && "text-graphite-muted")}>
                {humanizeStatus(step)}
              </span>
              {at ? <span className="font-mono text-[11px] text-graphite-muted">{formatDate(at)}</span> : null}
            </span>
          </li>
        )
      })}
      {closed ? (
        <li className="flex items-center gap-3 text-danger sm:flex-1 sm:flex-col sm:gap-2">
          <span className="flex size-8 items-center justify-center rounded-full border border-danger">
            <X className="size-4" aria-hidden="true" />
          </span>
          <span className="text-sm font-semibold">{humanizeStatus(order.status)}</span>
        </li>
      ) : null}
    </ol>
  )
}
