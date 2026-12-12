export function convert(amount: number, fromRate: number, toRate: number) {
  if (![amount, fromRate, toRate].every(Number.isFinite) || fromRate <= 0 || toRate <= 0) return 0
  const result = amount * fromRate / toRate
  return Number.isFinite(result) ? result : 0
}

export function totals(items: { category: string; cny: number }[]) {
  const result: Record<string, number> = Object.create(null)
  for (const item of items) {
    if (Number.isFinite(item.cny)) result[item.category] = (result[item.category] ?? 0) + item.cny
  }
  return result
}
