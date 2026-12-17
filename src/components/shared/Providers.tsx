"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { QueryClientProvider } from "@tanstack/react-query"
import { ThemeProvider } from "next-themes"

import { Toaster } from "@/components/ui/sonner"
import { queryClient } from "@/lib/query-client"

export function Providers({ children }: { children: React.ReactNode }) {
  const router = useRouter()

  React.useEffect(() => {
    function handleBanned() {
      router.push("/login?banned=1")
    }
    window.addEventListener("bechedaw:session-banned", handleBanned)
    return () =>
      window.removeEventListener("bechedaw:session-banned", handleBanned)
  }, [router])

  return (
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
      <QueryClientProvider client={queryClient}>
        {children}
        <Toaster />
      </QueryClientProvider>
    </ThemeProvider>
  )
}
