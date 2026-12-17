import { redirect } from "next/navigation"

import { roleHome } from "@/lib/auth-redirect"
import { getServerSession, userRole } from "@/lib/session"

export default async function DashboardIndex() {
  const session = await getServerSession()
  if (!session?.user) redirect("/login")
  redirect(roleHome(userRole(session.user)))
}
