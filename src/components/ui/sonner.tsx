"use client"

import { useTheme } from "next-themes"
import { Check, Info, LoaderCircle, TriangleAlert, X } from "lucide-react"
import { Toaster as Sonner, type ToasterProps } from "sonner"

const DURATION = 4500

/** Styled as small shop tags: a coloured, punched end with the icon, then the message. */
export function Toaster(props: ToasterProps) {
  const { theme = "system" } = useTheme()
  return (
    <Sonner
      theme={theme as ToasterProps["theme"]}
      position="top-right"
      closeButton
      gap={10}
      duration={DURATION}
      className="group/toaster"
      icons={{
        success: <Check className="size-5" strokeWidth={3} />,
        error: <X className="size-5" strokeWidth={3} />,
        warning: <TriangleAlert className="size-5" />,
        info: <Info className="size-5" />,
        loading: <LoaderCircle className="size-5 animate-spin" />,
        close: <X className="size-4" />,
      }}
      toastOptions={{
        unstyled: true,
        classNames: {
          toast:
            "toast-tag flex w-(--width) items-center gap-3 overflow-hidden rounded-2xl border border-bone-300 bg-bone-50 p-2.5 pr-2 font-sans text-graphite shadow-xl",
          success: "[--toast-tone:var(--success)] [--toast-ink:var(--bone-50)]",
          error: "[--toast-tone:var(--danger)] [--toast-ink:var(--bone-50)]",
          warning: "[--toast-tone:var(--ignition)] [--toast-ink:var(--ink)]",
          info: "[--toast-tone:var(--ignition)] [--toast-ink:var(--ink)]",
          icon: "flex size-11 shrink-0 items-center justify-center rounded-xl bg-[var(--toast-tone,var(--graphite))] text-[var(--toast-ink,var(--bone))]",
          content: "min-w-0 flex-1",
          title: "font-display text-[0.95rem] leading-snug font-bold break-words",
          description: "mt-0.5 text-sm leading-snug text-graphite-muted",
          actionButton: "h-9 shrink-0 rounded-full bg-ignition px-4 text-sm font-semibold text-ink",
          cancelButton: "h-9 shrink-0 rounded-full bg-bone-200 px-4 text-sm font-semibold text-graphite",
          closeButton:
            "order-last flex size-8 shrink-0 items-center justify-center rounded-full bg-transparent! text-graphite-muted transition-colors hover:bg-bone-200! hover:text-graphite",
        },
      }}
      {...props}
    />
  )
}
