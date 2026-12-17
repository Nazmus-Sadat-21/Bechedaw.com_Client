"use client"

import { useTheme } from "next-themes"
import { Toaster as Sonner, type ToasterProps } from "sonner"

export function Toaster(props: ToasterProps) {
  const { theme = "system" } = useTheme()
  return (
    <Sonner
      theme={theme as ToasterProps["theme"]}
      position="top-right"
      closeButton
      toastOptions={{
        classNames: {
          toast: "surface-card! shadow-brand!",
          title: "text-graphite font-semibold",
          description: "text-graphite-muted",
          actionButton: "bg-ignition! text-ink!",
          cancelButton: "bg-bone-200! text-graphite!",
        },
      }}
      {...props}
    />
  )
}
