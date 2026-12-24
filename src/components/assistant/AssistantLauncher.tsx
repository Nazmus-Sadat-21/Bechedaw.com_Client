"use client"

import * as React from "react"
import dynamic from "next/dynamic"
import { usePathname } from "next/navigation"
import { Sparkles } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"
import { onOpenAssistant } from "@/lib/assistant-events"
import { cn } from "@/lib/utils"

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
  const pathname = usePathname()
  // On phones the button would sit on top of the login and register forms.
  const onAuthPage = pathname === "/login" || pathname === "/register"
  // Dashboards open the assistant from their header, so it never covers table actions or pagination.
  const inDashboard = pathname.startsWith("/dashboard")
  const [open, setOpen] = React.useState(false)
  const [mounted, setMounted] = React.useState(false)
  const [loading, setLoading] = React.useState(false)

  const openAssistant = React.useCallback(async () => {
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
  }, [mounted, setOpen])

  React.useEffect(() => onOpenAssistant(() => void openAssistant()), [openAssistant])

  return (
    <>
      <Button
        type="button"
        aria-label="Open Bechedaw Assistant"
        aria-expanded={open}
        onMouseEnter={preloadAssistant}
        onFocus={preloadAssistant}
        onClick={() => void openAssistant()}
        disabled={loading}
        className={cn(
          "group fixed right-4 bottom-4 z-40 h-14 min-w-14 gap-0 rounded-full border-2 border-bone-50 bg-ignition px-4 text-ink shadow-[0_10px_30px_-8px_rgba(255,90,31,0.75)] ring-4 ring-ignition/20 transition-all hover:bg-ignition-600 hover:shadow-[0_14px_36px_-8px_rgba(255,90,31,0.85)] hover:ring-ignition/30 md:right-6 md:bottom-6",
          onAuthPage && "max-lg:hidden",
          inDashboard && "hidden",
          open && "pointer-events-none opacity-0"
        )}
      >
        {loading ? (
          <Spinner className="size-6" aria-hidden="true" />
        ) : (
          <Sparkles className="size-6" aria-hidden="true" />
        )}
        <span className="grid grid-cols-[0fr] transition-[grid-template-columns] duration-300 group-hover:grid-cols-[1fr] group-focus-visible:grid-cols-[1fr] motion-reduce:transition-none">
          <span className="overflow-hidden">
            <span className="block pl-2 text-base">Ask Bechedaw</span>
          </span>
        </span>
      </Button>
      {mounted ? <AssistantWidget open={open} onOpenChange={setOpen} /> : null}
    </>
  )
}
