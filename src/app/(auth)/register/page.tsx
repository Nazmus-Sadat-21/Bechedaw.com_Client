import type { Metadata } from "next"

import { RegisterForm } from "@/components/auth/RegisterForm"
import { isGoogleConfigured } from "@/lib/auth"

export const metadata: Metadata = { title: "Register" }

export default async function RegisterPage({
  searchParams,
}: {
  searchParams: Promise<{ role?: string; error?: string; error_description?: string }>
}) {
  const { role, error, error_description } = await searchParams
  return (
    <RegisterForm
      defaultRole={role === "seller" ? "seller" : "user"}
      googleEnabled={isGoogleConfigured()}
      oauthError={error ? `${error} ${error_description ?? ""}` : undefined}
    />
  )
}
