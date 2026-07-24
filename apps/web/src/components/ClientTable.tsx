import { Fragment, useMemo, useState } from "react";
import type { ClientGroup, Invoice } from "@relatorio-tecc/parser";
import { formatCurrency, formatDateBr, formatInteger } from "../format";

interface Props {
  clients: ClientGroup[];
  invoices: Invoice[];
}

type SortKey = "displayName" | "invoiceCount" | "totalValue" | "averageValue" | "lastDate";

const COLUMNS: { key: SortKey; label: string }[] = [
  { key: "displayName", label: "Cliente" },
  { key: "invoiceCount", label: "Quantidade" },
  { key: "totalValue", label: "Valor total" },
  { key: "averageValue", label: "Valor medio" },
  { key: "lastDate", label: "Ultima nota" },
];

export function ClientTable({ clients, invoices }: Props) {
  const [sortKey, setSortKey] = useState<SortKey>("totalValue");
  const [sortDir, setSortDir] = useState<1 | -1>(-1);
  const [expanded, setExpanded] = useState<Set<string>>(new Set());

  const invoicesByClient = useMemo(() => {
    const map = new Map<string, Invoice[]>();
    for (const inv of invoices) {
      const list = map.get(inv.cnpjRoot);
      if (list) list.push(inv);
      else map.set(inv.cnpjRoot, [inv]);
    }
    for (const list of map.values()) {
      list.sort((a, b) => b.date.localeCompare(a.date));
    }
    return map;
  }, [invoices]);

  const sorted = useMemo(() => {
    const copy = [...clients];
    copy.sort((a, b) => {
      const av = a[sortKey];
      const bv = b[sortKey];
      if (typeof av === "string" && typeof bv === "string") {
        return av.localeCompare(bv) * sortDir;
      }
      return ((av as number) - (bv as number)) * sortDir;
    });
    return copy;
  }, [clients, sortKey, sortDir]);

  function toggleSort(key: SortKey) {
    if (key === sortKey) {
      setSortDir((d) => (d === 1 ? -1 : 1) as 1 | -1);
    } else {
      setSortKey(key);
      setSortDir(-1);
    }
  }

  function toggleExpanded(key: string) {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  }

  if (clients.length === 0) {
    return (
      <div className="table-card">
        <div className="empty-state">Nenhum cliente encontrado para o filtro atual.</div>
      </div>
    );
  }

  return (
    <div className="table-card">
      <table>
        <thead>
          <tr>
            {COLUMNS.map((col) => (
              <th
                key={col.key}
                className={col.key === sortKey ? "sorted" : ""}
                onClick={() => toggleSort(col.key)}
              >
                {col.label}
                {col.key === sortKey ? (sortDir === 1 ? " ^" : " v") : ""}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {sorted.map((c) => {
            const isOpen = expanded.has(c.key);
            return (
              <Fragment key={c.key}>
                <tr
                  className="client-row"
                  onClick={() => toggleExpanded(c.key)}
                  aria-expanded={isOpen}
                >
                  <td className="client-name">
                    <span className={`expand-caret${isOpen ? " open" : ""}`}>&gt;</span>
                    {c.displayName}
                    {c.variants.length > 1 && (
                      <span className="client-variants">
                        tambem grafado como:{" "}
                        {c.variants.filter((v) => v !== c.displayName).join(", ")}
                      </span>
                    )}
                  </td>
                  <td>{formatInteger(c.invoiceCount)}</td>
                  <td>{formatCurrency(c.totalValue)}</td>
                  <td>{formatCurrency(c.averageValue)}</td>
                  <td>{formatDateBr(c.lastDate)}</td>
                </tr>
                {isOpen && (
                  <tr className="client-detail-row">
                    <td colSpan={COLUMNS.length}>
                      <table className="sub-table">
                        <thead>
                          <tr>
                            <th>Nota fiscal</th>
                            <th>Data</th>
                            <th>Pagamento</th>
                            <th>Valor</th>
                          </tr>
                        </thead>
                        <tbody>
                          {(invoicesByClient.get(c.cnpjRoot) ?? []).map((inv) => (
                            <tr key={inv.nfNumber}>
                              <td>{inv.nfNumber}</td>
                              <td>{formatDateBr(inv.date)}</td>
                              <td>{inv.paymentMethod}</td>
                              <td>{formatCurrency(inv.total)}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </td>
                  </tr>
                )}
              </Fragment>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
