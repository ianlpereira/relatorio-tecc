export function computeDateBounds(invoices: { date: string }[]): { min: string; max: string } {
  if (invoices.length === 0) return { min: "", max: "" };
  let min = invoices[0].date;
  let max = invoices[0].date;
  for (const inv of invoices) {
    if (inv.date < min) min = inv.date;
    if (inv.date > max) max = inv.date;
  }
  return { min, max };
}
