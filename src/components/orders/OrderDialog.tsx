import type { ReactNode } from "react"
import { MapPin, Phone } from "lucide-react"

import { ItemCell } from "@/components/dashboard/ItemCell"
import { OrderTimeline } from "@/components/dashboard/OrderTimeline"
import { PersonCell } from "@/components/dashboard/PersonCell"
import { StatusBadge } from "@/components/shared/StatusBadge"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { formatCurrency, formatDate } from "@/lib/format"
import type { Order } from "@/types"

interface OrderDialogProps {
  order: Order
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  description: string
  /** Shows the buyer's and seller's accounts. */
  showParties?: boolean
  footer?: ReactNode
}

export function OrderDialog({ order, open, onOpenChange, title, description, showParties, footer }: OrderDialogProps) {
  const { shippingAddress: address, buyer, seller } = order
  const phone = address?.phone ?? buyer?.phone

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto rounded-3xl p-5 sm:max-w-xl sm:p-7">
        <DialogHeader>
          <DialogTitle className="display-wide text-2xl font-extrabold">{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <div className="flex flex-col gap-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <ItemCell
              image={order.listing.images?.[0]}
              title={order.listing.title}
              detail={`Ordered ${formatDate(order.createdAt)}`}
            />
            <p className="display-wide text-2xl tabular-nums">{formatCurrency(order.amount)}</p>
          </div>
          <OrderTimeline order={order} />
          {showParties ? (
            <div className="grid gap-4 border-y border-dashed border-bone-300 py-5 sm:grid-cols-2">
              <PersonCell image={buyer?.image} name={buyer?.name ?? "Deleted account"} detail="Buyer" />
              <PersonCell
                image={seller?.image}
                name={seller?.businessName ?? seller?.name ?? "Deleted account"}
                detail="Seller"
              />
            </div>
          ) : null}
          <div className="flex flex-col gap-3 rounded-2xl bg-bone-200/60 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-display text-lg font-extrabold">{address?.fullName ?? buyer?.name}</p>
              <StatusBadge status={order.paymentStatus} kind="payment" />
            </div>
            {phone ? (
              <a href={`tel:${phone}`} className="flex w-fit items-center gap-2 font-semibold hover:underline">
                <Phone className="size-4" aria-hidden="true" />
                {phone}
              </a>
            ) : null}
            <p className="flex items-start gap-2">
              <MapPin className="mt-1 size-4 shrink-0" aria-hidden="true" />
              {[address?.address, address?.city, address?.postalCode].filter(Boolean).join(", ")}
            </p>
          </div>
          {footer}
        </div>
      </DialogContent>
    </Dialog>
  )
}
