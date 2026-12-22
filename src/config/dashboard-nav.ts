import {
  Bell,
  Heart,
  LayoutDashboard,
  ListChecks,
  Package,
  PlusCircle,
  ReceiptText,
  Star,
  Store,
  Tags,
  Users,
  UserCircle,
  BadgeCheck,
  ShoppingBag,
  Wallet,
  type LucideIcon,
} from "lucide-react"

import type { Role } from "@/types"

export interface NavItem {
  label: string
  href: string
  icon: LucideIcon
  /** Exact match only (used for overview links). */
  exact?: boolean
}

const user = "/dashboard/user"
const seller = "/dashboard/seller"
const admin = "/dashboard/admin"

export const dashboardNav: Record<Role, NavItem[]> = {
  user: [
    { label: "Overview", href: user, icon: LayoutDashboard, exact: true },
    { label: "My Orders", href: `${user}/orders`, icon: Package },
    { label: "My Reviews", href: `${user}/reviews`, icon: Star },
    { label: "Wishlist", href: `${user}/wishlist`, icon: Heart },
    { label: "Payments", href: `${user}/payments`, icon: Wallet },
    { label: "Notifications", href: `${user}/notifications`, icon: Bell },
    { label: "Become a Seller", href: `${user}/become-seller`, icon: Store },
    { label: "Profile", href: `${user}/profile`, icon: UserCircle },
  ],
  seller: [
    { label: "Overview", href: seller, icon: LayoutDashboard, exact: true },
    { label: "My Listings", href: `${seller}/listings`, icon: ListChecks },
    { label: "Create Listing", href: `${seller}/listings/create`, icon: PlusCircle },
    { label: "My Sales", href: `${seller}/sales`, icon: ReceiptText },
    { label: "My Purchases", href: `${seller}/purchases`, icon: ShoppingBag },
    { label: "Payments", href: `${seller}/payments`, icon: Wallet },
    { label: "Notifications", href: `${seller}/notifications`, icon: Bell },
    { label: "Profile", href: `${seller}/profile`, icon: UserCircle },
  ],
  admin: [
    { label: "Overview", href: admin, icon: LayoutDashboard, exact: true },
    { label: "Users", href: `${admin}/users`, icon: Users },
    { label: "Sellers", href: `${admin}/sellers`, icon: BadgeCheck },
    { label: "Listings", href: `${admin}/listings`, icon: ListChecks },
    { label: "Categories", href: `${admin}/categories`, icon: Tags },
    { label: "Orders", href: `${admin}/orders`, icon: Package },
    { label: "Transactions", href: `${admin}/transactions`, icon: Wallet },
    { label: "Reviews", href: `${admin}/reviews`, icon: Star },
    { label: "Notifications", href: `${admin}/notifications`, icon: Bell },
    { label: "Profile", href: `${admin}/profile`, icon: UserCircle },
  ],
}
