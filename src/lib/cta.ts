import type { Role } from "@/types"

/** Where the "Start Selling" CTA points. null means hide it (admins). */
export function sellHref(role: Role | null) {
  if (role === "admin") return null
  if (role === "seller") return "/dashboard/seller"
  if (role === "user") return "/dashboard/user/become-seller"
  return "/register?role=seller"
}
