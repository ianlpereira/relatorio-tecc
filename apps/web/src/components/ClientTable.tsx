import { useMemo, useState } from "react";
import type { ClientGroup } from "@relatorio-tecc/parser";
import { formatCurrency, formatDateBr, formatInteger } from "../format";

interface Props {
  clients: ClientGroup[];
}

type SortKey = "displayName" | "invoiceCount" | "totalValue" | "averageValue" | "lastDate";

const COLUMNS: { key: SortKey; label: string }[] = [
  { key: "displayName", label: "Cliente" },
  { key: "invoiceCount", label: "Quantidade" },
  { key: "totalValue", label: "Valor total" },
  { key: "averageValue", label: "Valor medio" },
  { key: "lastDate", label: "Ultima nota" },
];

export function ClientTable({ clients }: Props) {
  const [sortKey, setSortKey] = useState<SortKey>("totalValue");
  const [sortDir, setSortDir] = useState<1 | -1>(-1);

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
          {sorted.map((c) => (
            <tr key={c.key}>
              <td className="client-name">
                {c.displayName}
                {c.variants.length > 1 && (
                  <span className="client-variants">
                    tambem grafado como: {c.variants.filter((v) => v !== c.displayName).join(", ")}
                  </span>
                )}
              </td>
              <td>{formatInteger(c.invoiceCount)}</td>
              <td>{formatCurrency(c.totalValue)}</td>
              <td>{formatCurrency(c.averageValue)}</td>
              <td>{formatDateBr(c.lastDate)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
