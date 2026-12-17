import { headers } from "next/headers"
import { redirect } from "next/navigation"

import { auth } from "@/lib/auth"
import type { Role } from "@/types"

export async function getServerSession() {
  return auth.api.getSession({ headers: await headers() })
}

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
