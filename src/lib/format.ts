import { formatDistanceToNow } from "date-fns"

const currencyFormatter = new Intl.NumberFormat("en-BD", {
  maximumFractionDigits: 0,
})

const dateFormatter = new Intl.DateTimeFormat("en-BD", {
  day: "numeric",
  month: "short",
  year: "numeric",
})

export function formatCurrency(value: number) {
  return `৳${currencyFormatter.format(value)}`
}

export function formatDate(value: string | Date) {
  const date = typeof value === "string" ? new Date(value) : value
  if (Number.isNaN(date.getTime())) return "—"
  return dateFormatter.format(date)
}

export function shortOrderId(id: string) {
  return `#${id.slice(-8)}`
}

export function formatRelativeTime(value: string) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return "—"
  return formatDistanceToNow(date, { addSuffix: true })
}

export function initials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("")
}
