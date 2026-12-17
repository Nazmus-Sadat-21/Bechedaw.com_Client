import type { Role } from "@/types"

export function roleHome(role: Role | string | null | undefined) {
  if (role === "admin") return "/dashboard/admin"
  if (role === "seller") return "/dashboard/seller"
  return "/dashboard/user"
}

/** Only allow same-site relative paths to avoid open redirects. */
export function safeRedirect(target: string | null | undefined) {
  if (!target || !target.startsWith("/") || target.startsWith("//") || target.startsWith("/\\")) {
    return null
  }
  return target
}
