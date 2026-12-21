import type { Metadata } from "next"

import { LoginForm } from "@/components/auth/LoginForm"
import { isGoogleConfigured } from "@/lib/auth"

export const metadata: Metadata = { title: "Login" }

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ redirect?: string; banned?: string; error?: string; error_description?: string }>
}) {
  const { redirect, banned, error, error_description } = await searchParams
  return (
    <LoginForm
      redirectTo={redirect}
      banned={banned === "1"}
      googleEnabled={isGoogleConfigured()}
      oauthError={error ? `${error} ${error_description ?? ""}` : undefined}
    />
  )
}
