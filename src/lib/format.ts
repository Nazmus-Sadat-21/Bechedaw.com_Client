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
