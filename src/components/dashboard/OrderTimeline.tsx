import { CircleCheck, ClipboardList, PackageCheck, Truck, X } from "lucide-react"

import { humanizeStatus } from "@/components/shared/StatusBadge"
import { formatDate } from "@/lib/format"
import { cn } from "@/lib/utils"
import type { Order, OrderStatus } from "@/types"

const steps: OrderStatus[] = ["pending", "confirmed", "shipped", "delivered"]
const stepIcons = [ClipboardList, CircleCheck, Truck, PackageCheck]

export function OrderTimeline({ order }: { order: Order }) {
  const closed = order.status === "cancelled" || order.status === "refunded"
  const reached = (status: OrderStatus) => order.timeline?.find((entry) => entry.status === status)?.at
  const currentIndex = steps.indexOf(order.status)

  return (
    <ol className="flex flex-col gap-6 sm:flex-row sm:gap-0" aria-label="Order progress">
      {steps.map((step, index) => {
        const done = !closed && index <= currentIndex
        const Icon = stepIcons[index]
        const at = reached(step)
        return (
          <li key={step} className="relative flex flex-1 items-center gap-4 sm:flex-col sm:gap-3 sm:text-center">
            {index > 0 ? (
              <span
                aria-hidden="true"
                className={cn(
                  "absolute border-dashed max-sm:-top-6 max-sm:left-6 max-sm:h-6 max-sm:border-l-2 sm:top-6 sm:right-1/2 sm:w-full sm:border-t-2",
                  done ? "border-ignition" : "border-bone-300"
                )}
              />
            ) : null}
            <span
              className={cn(
                "relative flex size-12 shrink-0 items-center justify-center rounded-2xl",
                done ? "bg-ignition text-ink" : "bg-bone-200 text-graphite-muted"
              )}
            >
              <Icon className="size-5" aria-hidden="true" />
            </span>
            <span className="flex flex-col">
              <span className={cn("font-semibold", !done && "text-graphite-muted")}>
                {humanizeStatus(step)}
              </span>
              {at ? <span className="text-sm text-graphite-muted">{formatDate(at)}</span> : null}
            </span>
          </li>
        )
      })}
      {closed ? (
        <li className="flex items-center gap-3 text-danger sm:flex-1 sm:flex-col sm:gap-2">
          <span className="flex size-12 items-center justify-center rounded-2xl bg-danger/10">
            <X className="size-5" aria-hidden="true" />
          </span>
          <span className="text-sm font-semibold">{humanizeStatus(order.status)}</span>
        </li>
      ) : null}
    </ol>
  )
}
