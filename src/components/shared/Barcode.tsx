import { cn } from "@/lib/utils"

/** Printed barcode for shop tags, purely decorative. */
export function Barcode({ className }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "block h-9 w-full bg-[repeating-linear-gradient(90deg,var(--ink)_0_2px,transparent_2px_5px,var(--ink)_5px_6px,transparent_6px_10px,var(--ink)_10px_13px,transparent_13px_15px)]",
        className
      )}
    />
  )
}
