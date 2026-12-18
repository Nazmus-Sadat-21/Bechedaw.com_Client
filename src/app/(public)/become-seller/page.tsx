import type { Metadata } from "next"
import { redirect } from "next/navigation"

import { getServerSession, userRole } from "@/lib/session"

export const metadata: Metadata = { title: "Become a Seller" }

export default async function BecomeSellerPage() {
  const session = await getServerSession()
  if (!session?.user) redirect("/login?redirect=/become-seller")
  const role = userRole(session.user)
  redirect(role === "user" ? "/dashboard/user/become-seller" : `/dashboard/${role}`)
}
