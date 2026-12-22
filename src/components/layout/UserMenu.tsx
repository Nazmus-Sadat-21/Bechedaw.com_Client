"use client"

import { AccountMenu } from "@/components/layout/AccountMenu"
import { useRole } from "@/hooks/useRole"

export function UserMenu() {
  const { session, role } = useRole()
  if (!session?.user) return null
  return <AccountMenu user={session.user} role={role ?? "user"} />
}
