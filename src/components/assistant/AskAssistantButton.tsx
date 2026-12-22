"use client"

import { Sparkles } from "lucide-react"

import { Button } from "@/components/ui/button"
import { openAssistant } from "@/lib/assistant-events"

export function AskAssistantButton() {
  return (
    <Button type="button" size="lg" onClick={openAssistant} className="rounded-full">
      <Sparkles aria-hidden="true" />
      Ask the assistant
    </Button>
  )
}
