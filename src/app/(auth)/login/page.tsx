import type { Metadata } from "next"

import { LoginForm } from "@/components/auth/LoginForm"

export const metadata: Metadata = { title: "Login" }

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ redirect?: string; banned?: string }>
}) {
  const { redirect, banned } = await searchParams
  return <LoginForm redirectTo={redirect} banned={banned === "1"} />
}
