import { headers } from "next/headers"
import { redirect } from "next/navigation"

import { auth } from "@/lib/auth"
import { roleHome } from "@/lib/auth-redirect"

export default async function AuthLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const session = await auth.api.getSession({ headers: await headers() })
  if (session?.user) {
    const role = (session.user as { role?: string }).role
    redirect(roleHome(role))
  }

  return children
}
