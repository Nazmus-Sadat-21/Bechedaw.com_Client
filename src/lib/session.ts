import { cache } from "react"
import { headers } from "next/headers"
import { redirect } from "next/navigation"

import { auth } from "@/lib/auth"
import type { Role, SellerStatus } from "@/types"

/** Deduplicated per request so nested layouts share one session lookup. */
export const getServerSession = cache(async () => {
  return auth.api.getSession({ headers: await headers() })
})

export function userRole(user: object): Role {
  return ((user as { role?: Role }).role ?? "user") as Role
}

/** Redirects to login (no session / banned) or /unauthorized (wrong role). */
export async function requireRole(role: Role) {
  const session = await getServerSession()
  if (!session?.user) redirect("/login")
  if ((session.user as { isBanned?: boolean }).isBanned) redirect("/login?banned=1")
  if (userRole(session.user) !== role) redirect("/unauthorized")
  return session
}

/** Buyer-capable routes: buyers and approved sellers only (UC-22, UC-23). */
export async function requireBuyerSession() {
  const session = await getServerSession()
  if (!session?.user) redirect("/login")
  if ((session.user as { isBanned?: boolean }).isBanned) redirect("/login?banned=1")

  const role = userRole(session.user)
  const sellerStatus = (session.user as { sellerStatus?: SellerStatus }).sellerStatus
  if (role === "admin" || (role === "seller" && sellerStatus !== "approved")) {
    redirect("/unauthorized")
  }
  return session
}
