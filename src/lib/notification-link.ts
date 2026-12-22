import type { Role } from "@/types"

const dashboards: Record<Role, string> = {
  user: "/dashboard/user",
  seller: "/dashboard/seller",
  admin: "/dashboard/admin",
}

const orders: Record<Role, string> = {
  user: "/dashboard/user/orders",
  seller: "/dashboard/seller/purchases",
  admin: "/dashboard/admin/orders",
}

/**
 * Page a notification opens. The server stores a few role-neutral paths that are not
 * real routes here, so those are mapped to the matching page for the current role.
 */
export function notificationHref(link: string | undefined, role: Role | null) {
  const current = role ?? "user"
  // Only same-site paths are followed.
  if (!link?.startsWith("/") || link.startsWith("//")) return dashboards[current]
  if (link === "/dashboard/orders") return orders[current]
  return link.replace(/^(\/dashboard\/(?:user|seller|admin))\/overview$/, "$1")
}
