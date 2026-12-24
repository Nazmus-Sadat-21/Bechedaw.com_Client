"use client"

import { useTheme } from "next-themes"
import { Check, Info, LoaderCircle, TriangleAlert, X } from "lucide-react"
import { Toaster as Sonner, type ToasterProps } from "sonner"

const DURATION = 4500

/** Styled as elevated shop tags: a tone-coloured accent, soft icon badge and countdown bar. */
export function Toaster(props: ToasterProps) {
  const { theme = "system" } = useTheme()
  return (
    <Sonner
      theme={theme as ToasterProps["theme"]}
      position="top-right"
      visibleToasts={3}
      closeButton
      gap={12}
      offset={20}
      mobileOffset={16}
      duration={DURATION}
      className="group/toaster"
      icons={{
        success: <Check className="size-5" strokeWidth={2.75} />,
        error: <X className="size-5" strokeWidth={2.75} />,
        warning: <TriangleAlert className="size-5" />,
        info: <Info className="size-5" />,
        loading: <LoaderCircle className="size-5 animate-spin" />,
        close: <X className="size-4" />,
      }}
      toastOptions={{
        unstyled: true,
        classNames: {
          toast:
            "toast-tag flex w-(--width) items-center gap-3 overflow-hidden rounded-2xl bg-bone-50/95 py-3 pr-2.5 pl-3 font-sans text-graphite backdrop-blur-md",
          success: "[--toast-tone:var(--success)]",
          error: "[--toast-tone:var(--danger)]",
          warning: "[--toast-tone:var(--ignition)]",
          info: "[--toast-tone:var(--graphite-600)]",
          loading: "[--toast-tone:var(--ignition)]",
          icon: "flex size-10 shrink-0 items-center justify-center rounded-xl bg-[color-mix(in_srgb,var(--toast-tone,var(--graphite))_14%,transparent)] text-[var(--toast-tone,var(--graphite))] ring-1 ring-[color-mix(in_srgb,var(--toast-tone,var(--graphite))_28%,transparent)] animate-[toast-icon-in_320ms_ease-out]",
          content: "min-w-0 flex-1",
          title: "font-display text-sm leading-snug font-bold tracking-[-0.01em] text-graphite break-words",
          description: "mt-0.5 text-[0.8125rem] leading-relaxed text-graphite-muted",
          actionButton:
            "h-8 shrink-0 rounded-full bg-ignition px-3.5 text-xs font-bold text-ink transition-colors hover:bg-ignition-600",
          cancelButton:
            "h-8 shrink-0 rounded-full bg-bone-200 px-3.5 text-xs font-semibold text-graphite transition-colors hover:bg-bone-300",
          closeButton:
            "order-last flex size-8 shrink-0 items-center justify-center rounded-full bg-transparent! text-graphite-muted transition-colors hover:bg-bone-200! hover:text-graphite",
        },
      }}
      {...props}
    />
  )
}
