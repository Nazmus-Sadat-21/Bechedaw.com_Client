"use client"

import { useSession } from "@/lib/auth-client"
import type { Role, SellerStatus } from "@/types"

export function useRole() {
  const { data, isPending } = useSession()
  const user = data?.user as unknown as Record<string, unknown> | undefined
  const role = (user?.role as Role | undefined) ?? null
  const sellerStatus = (user?.sellerStatus as SellerStatus | undefined) ?? null

  return {
    session: data,
    user,
    role,
    sellerStatus,
    isPending,
    isAuthenticated: Boolean(data?.user),
    isApprovedSeller: role === "seller" && sellerStatus === "approved",
  }
}
