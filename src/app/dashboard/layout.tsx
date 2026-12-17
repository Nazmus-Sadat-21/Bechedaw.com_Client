import { redirect } from "next/navigation"

import { getServerSession } from "@/lib/session"

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const session = await getServerSession()
  if (!session?.user) redirect("/login")
  if ((session.user as { isBanned?: boolean }).isBanned) redirect("/login?banned=1")

  return <>{children}</>
}
