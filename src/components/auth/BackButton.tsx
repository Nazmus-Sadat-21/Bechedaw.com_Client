"use client"

import { useRouter } from "next/navigation"
import { ArrowLeft } from "lucide-react"

import { Button } from "@/components/ui/button"

export function BackButton() {
  const router = useRouter()

  function goBack() {
    if (window.history.length > 1) router.back()
    else router.push("/")
  }

  return (
    <Button type="button" variant="ghost" size="sm" onClick={goBack} className="-ml-2 self-start shadow-none">
      <ArrowLeft aria-hidden="true" />
      Back
    </Button>
  )
}
