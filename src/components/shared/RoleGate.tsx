"use client"

import type { ReactNode } from "react"

import { useRole } from "@/hooks/useRole"
import type { Role } from "@/types"

interface RoleGateProps {
  allow: Role | Role[]
  children: ReactNode
  fallback?: ReactNode
}

/** Hides UI by role. Cosmetic only: never rely on it for security. */
export function RoleGate({ allow, children, fallback = null }: RoleGateProps) {
  const { role, isPending } = useRole()
  if (isPending || !role) return fallback
  const allowed = Array.isArray(allow) ? allow : [allow]
  return allowed.includes(role) ? children : fallback
}
