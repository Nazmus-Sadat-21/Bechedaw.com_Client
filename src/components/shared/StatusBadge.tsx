import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"

type BadgeVariant =
  | "default"
  | "secondary"
  | "destructive"
  | "success"
  | "outline"
  | "ghost"

export type StatusKind =
  | "order"
  | "payment"
  | "listing"
  | "application"
  | "seller"
  | "transaction"

const variants: Record<string, BadgeVariant> = {
  pending: "default",
  confirmed: "success",
  shipped: "secondary",
  delivered: "success",
  cancelled: "destructive",
  unpaid: "outline",
  paid: "success",
  failed: "destructive",
  refunded: "destructive",
  approved: "success",
  active: "success",
  rejected: "destructive",
  sold: "secondary",
}

export function humanizeStatus(status: string) {
  return status
    .split(/[-_]/)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ")
}

interface StatusBadgeProps {
  status: string
  kind?: StatusKind
  label?: string
  className?: string
}

export function StatusBadge({
  status,
  kind,
  label,
  className,
}: StatusBadgeProps) {
  const variant = variants[status] ?? "outline"
  const text = label ?? humanizeStatus(status)

  return (
    <Badge
      variant={variant}
      aria-label={kind ? `${kind} status: ${text}` : undefined}
      className={cn(className)}
    >
      {text}
    </Badge>
  )
}
