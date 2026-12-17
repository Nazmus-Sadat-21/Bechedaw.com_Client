"use client"

import { Toaster as Sonner, type ToasterProps } from "sonner"

export function Toaster(props: ToasterProps) {
  return (
    <Sonner
      position="top-right"
      closeButton
      toastOptions={{
        classNames: {
          toast: "surface-card! shadow-brand!",
          title: "text-graphite font-semibold",
          description: "text-graphite-muted",
          actionButton: "bg-ignition! text-graphite!",
          cancelButton: "bg-bone-200! text-graphite!",
        },
      }}
      {...props}
    />
  )
}
