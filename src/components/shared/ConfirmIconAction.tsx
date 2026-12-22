import * as React from "react"

import { ConfirmDialog } from "@/components/shared/ConfirmDialog"
import { iconActionClass } from "@/components/shared/IconAction"

interface ConfirmIconActionProps {
  label: string
  icon: React.ReactNode
  tone?: Parameters<typeof iconActionClass>[0]
  title: string
  description: string
  confirmLabel?: string
  destructive?: boolean
  pending?: boolean
  onConfirm: () => void | Promise<void>
}

/** Icon button for a table row that asks before it acts. */
export function ConfirmIconAction({ label, icon, tone, confirmLabel = label, ...dialog }: ConfirmIconActionProps) {
  return (
    <ConfirmDialog
      trigger={icon}
      triggerVariant="ghost"
      triggerSize="icon"
      triggerLabel={label}
      triggerClassName={iconActionClass(tone)}
      confirmLabel={confirmLabel}
      {...dialog}
    />
  )
}
