/** Last six months, with zero for months without data. Months are "YYYY-MM". */
export function lastSixMonths(data: { month: string; amount: number }[]) {
  const amounts = new Map(data.map((item) => [item.month, item.amount]))
  const now = new Date()
  return Array.from({ length: 6 }, (_, index) => {
    const date = new Date(now.getFullYear(), now.getMonth() - 5 + index, 1)
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`
    return { month: date.toLocaleDateString("en", { month: "short" }), amount: amounts.get(key) ?? 0 }
  })
}
