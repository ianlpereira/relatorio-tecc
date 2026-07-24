import type { ClientComparisonRow, ClientGroup, CompareResult } from "./types";

/**
 * Matches two independent client aggregations (e.g. two different PDF
 * uploads, or two periods) by CNPJ root and computes the delta between
 * them. A client only present in `b` is "new"; only present in `a` is
 * "lost"; present in both is "common".
 */
export function compareClientGroups(a: ClientGroup[], b: ClientGroup[]): CompareResult {
  const bByKey = new Map(b.map((c) => [c.key, c]));
  const seen = new Set<string>();
  const rows: ClientComparisonRow[] = [];

  for (const clientA of a) {
    const clientB = bByKey.get(clientA.key);
    seen.add(clientA.key);

    const totalA = clientA.totalValue;
    const totalB = clientB?.totalValue ?? 0;
    const countA = clientA.invoiceCount;
    const countB = clientB?.invoiceCount ?? 0;

    rows.push({
      key: clientA.key,
      displayName: clientB?.displayName ?? clientA.displayName,
      totalA,
      totalB,
      deltaValue: totalB - totalA,
      deltaValuePct: totalA !== 0 ? ((totalB - totalA) / totalA) * 100 : null,
      countA,
      countB,
      deltaCount: countB - countA,
      status: clientB ? "common" : "lost",
    });
  }

  for (const clientB of b) {
    if (seen.has(clientB.key)) continue;
    rows.push({
      key: clientB.key,
      displayName: clientB.displayName,
      totalA: 0,
      totalB: clientB.totalValue,
      deltaValue: clientB.totalValue,
      deltaValuePct: null,
      countA: 0,
      countB: clientB.invoiceCount,
      deltaCount: clientB.invoiceCount,
      status: "new",
    });
  }

  rows.sort((x, y) => Math.abs(y.deltaValue) - Math.abs(x.deltaValue));

  return {
    rows,
    totalA: a.reduce((sum, c) => sum + c.totalValue, 0),
    totalB: b.reduce((sum, c) => sum + c.totalValue, 0),
    countA: a.reduce((sum, c) => sum + c.invoiceCount, 0),
    countB: b.reduce((sum, c) => sum + c.invoiceCount, 0),
  };
}
