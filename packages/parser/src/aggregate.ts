import type { AggregateOptions, AggregateResult, ClientGroup, Invoice } from "./types";

function normalizeForSearch(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase();
}

function pickDisplayName(variants: Map<string, number>): string {
  let best = "";
  let bestCount = -1;
  for (const [name, count] of variants) {
    if (count > bestCount || (count === bestCount && name.length > best.length)) {
      best = name;
      bestCount = count;
    }
  }
  return best;
}

export function filterInvoices(invoices: Invoice[], options: AggregateOptions): Invoice[] {
  const { from, to, clientSearch } = options;
  const search = clientSearch ? normalizeForSearch(clientSearch) : "";

  return invoices.filter((inv) => {
    if (from && inv.date < from) return false;
    if (to && inv.date > to) return false;
    if (search && !normalizeForSearch(inv.clientNameRaw).includes(search)) return false;
    return true;
  });
}

/**
 * Clients are merged by CNPJ root (first 8 digits): the same company keeps
 * a stable root across branches/filiais, which also happens to absorb the
 * spelling typos found across rows (e.g. "TECC EMPRENDIMENTOS" vs
 * "TECC EMPREENDIMENTOS" vs "TECC EMPREENDIMETOS" all share CNPJ root 07308422).
 */
export function aggregate(invoices: Invoice[], options: AggregateOptions = {}): AggregateResult {
  const filtered = filterInvoices(invoices, options);

  const groups = new Map<
    string,
    { variants: Map<string, number>; count: number; total: number; first: string; last: string }
  >();

  for (const inv of filtered) {
    let group = groups.get(inv.cnpjRoot);
    if (!group) {
      group = { variants: new Map(), count: 0, total: 0, first: inv.date, last: inv.date };
      groups.set(inv.cnpjRoot, group);
    }
    group.variants.set(inv.clientNameRaw, (group.variants.get(inv.clientNameRaw) ?? 0) + 1);
    group.count += 1;
    group.total += inv.total;
    if (inv.date < group.first) group.first = inv.date;
    if (inv.date > group.last) group.last = inv.date;
  }

  const clients: ClientGroup[] = [...groups.entries()]
    .map(([cnpjRoot, g]) => ({
      key: cnpjRoot,
      displayName: pickDisplayName(g.variants),
      cnpjRoot,
      variants: [...g.variants.keys()],
      invoiceCount: g.count,
      totalValue: g.total,
      averageValue: g.count > 0 ? g.total / g.count : 0,
      firstDate: g.first,
      lastDate: g.last,
    }))
    .sort((a, b) => b.totalValue - a.totalValue);

  const totalInvoices = filtered.length;
  const totalValue = filtered.reduce((sum, inv) => sum + inv.total, 0);

  const byDayMap = new Map<string, { total: number; count: number }>();
  for (const inv of filtered) {
    const entry = byDayMap.get(inv.date) ?? { total: 0, count: 0 };
    entry.total += inv.total;
    entry.count += 1;
    byDayMap.set(inv.date, entry);
  }
  const byDay = [...byDayMap.entries()]
    .map(([date, v]) => ({ date, ...v }))
    .sort((a, b) => a.date.localeCompare(b.date));

  const byPaymentMethodMap = new Map<string, { total: number; count: number }>();
  for (const inv of filtered) {
    const entry = byPaymentMethodMap.get(inv.paymentMethod) ?? { total: 0, count: 0 };
    entry.total += inv.total;
    entry.count += 1;
    byPaymentMethodMap.set(inv.paymentMethod, entry);
  }
  const byPaymentMethod = [...byPaymentMethodMap.entries()]
    .map(([method, v]) => ({ method, ...v }))
    .sort((a, b) => b.total - a.total);

  return {
    clients,
    totalInvoices,
    totalValue,
    averageValue: totalInvoices > 0 ? totalValue / totalInvoices : 0,
    uniqueClients: clients.length,
    byDay,
    byPaymentMethod,
  };
}
