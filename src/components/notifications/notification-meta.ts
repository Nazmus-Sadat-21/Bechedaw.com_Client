import {
  BadgeCheck,
  Bell,
  CheckCircle2,
  CircleX,
  CreditCard,
  PackageCheck,
  RotateCcw,
  ShoppingBag,
  Star,
  Truck,
  XCircle,
  type LucideIcon,
} from "lucide-react"

export type NotificationTone = "success" | "danger" | "warning" | "neutral"

interface NotificationMeta {
  icon: LucideIcon
  tone: NotificationTone
  label: string
}

const meta: Record<string, NotificationMeta> = {
  seller_approved: { icon: BadgeCheck, tone: "success", label: "Seller approved" },
  seller_rejected: { icon: CircleX, tone: "danger", label: "Seller rejected" },
  listing_approved: { icon: CheckCircle2, tone: "success", label: "Listing approved" },
  listing_rejected: { icon: XCircle, tone: "danger", label: "Listing rejected" },
  order_placed: { icon: ShoppingBag, tone: "warning", label: "New order" },
  payment_success: { icon: CreditCard, tone: "success", label: "Payment" },
  order_shipped: { icon: Truck, tone: "warning", label: "Shipping" },
  order_delivered: { icon: PackageCheck, tone: "success", label: "Delivered" },
  review_received: { icon: Star, tone: "warning", label: "Review" },
  refund_processed: { icon: RotateCcw, tone: "danger", label: "Refund" },
}

export function notificationMeta(type: string): NotificationMeta {
  return meta[type] ?? { icon: Bell, tone: "neutral", label: "Update" }
}

export function notificationToneClass(tone: NotificationTone) {
  switch (tone) {
    case "success": return "bg-success/10 text-success"
    case "danger": return "bg-danger/10 text-danger"
    case "warning": return "bg-ignition-100 text-graphite"
    default: return "bg-bone-200 text-graphite"
  }
}
