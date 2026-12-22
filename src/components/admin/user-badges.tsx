import { Ban, CircleCheck, ShieldCheck, Store, Tag } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import type { Role } from "@/types"

const roles = {
  user: { label: "Buyer", icon: Tag, variant: "outline" },
  seller: { label: "Seller", icon: Store, variant: "secondary" },
  admin: { label: "Admin", icon: ShieldCheck, variant: "default" },
} as const

export function RoleBadge({ role }: { role: Role }) {
  const { label, icon: Icon, variant } = roles[role]
  return (
    <Badge variant={variant}>
      <Icon aria-hidden="true" />
      {label}
    </Badge>
  )
}

export function AccountBadge({ banned, bannedLabel = "Banned" }: { banned: boolean; bannedLabel?: string }) {
  return (
    <Badge variant={banned ? "destructive" : "success"}>
      {banned ? <Ban aria-hidden="true" /> : <CircleCheck aria-hidden="true" />}
      {banned ? bannedLabel : "Active"}
    </Badge>
  )
}
