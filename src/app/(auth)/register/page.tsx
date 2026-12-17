import type { Metadata } from "next"

import { RegisterForm } from "@/components/auth/RegisterForm"

export const metadata: Metadata = { title: "Register" }

export default async function RegisterPage({
  searchParams,
}: {
  searchParams: Promise<{ role?: string }>
}) {
  const { role } = await searchParams
  return <RegisterForm defaultRole={role === "seller" ? "seller" : "user"} />
}
