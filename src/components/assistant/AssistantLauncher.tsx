"use client"

import * as React from "react"
import dynamic from "next/dynamic"
import { Bot } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"

// Loaded only when the user opens (or hovers) the assistant so its chat UI and
// dependencies stay out of the initial bundle for every route.
let assistantModule: Promise<typeof import("./AssistantWidget")> | null = null
const loadAssistant = () =>
  (assistantModule ??= import("./AssistantWidget").catch((error: unknown) => {
    // Forget the failed attempt so the next click can retry.
    assistantModule = null
    throw error
  }))
const preloadAssistant = () => {
  loadAssistant().catch(() => {
    // Preloading is best effort; a click reports the failure.
  })
}
const AssistantWidget = dynamic(() => loadAssistant().then((m) => m.AssistantWidget), {
  ssr: false,
})

export function AssistantLauncher() {
  const [open, setOpen] = React.useState(false)
  const [mounted, setMounted] = React.useState(false)
  const [loading, setLoading] = React.useState(false)

  async function openAssistant() {
    if (mounted) {
      setOpen(true)
      return
    }
    setLoading(true)
    try {
      await loadAssistant()
      setMounted(true)
      setOpen(true)
    } catch {
      toast.error("Could not open the assistant. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <Button
        type="button"
        size="icon-lg"
        aria-label="Open Bechedaw Assistant"
        aria-expanded={open}
        onMouseEnter={preloadAssistant}
        onFocus={preloadAssistant}
        onClick={() => void openAssistant()}
        disabled={loading}
        className="fixed right-4 bottom-4 z-40 size-14 rounded-full bg-ignition text-ink shadow-lg hover:bg-ignition-600"
      >
        {loading ? (
          <Spinner className="size-6" aria-hidden="true" />
        ) : (
          <Bot className="size-6" aria-hidden="true" />
        )}
      </Button>
      {mounted ? <AssistantWidget open={open} onOpenChange={setOpen} /> : null}
    </>
  )
}
