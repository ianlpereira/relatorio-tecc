import type { ClientGroup } from "@relatorio-tecc/parser";
import { formatCurrency, formatInteger } from "../format";

interface Props {
  totalInvoices: number;
  totalValue: number;
  averageValue: number;
  uniqueClients: number;
  clients: ClientGroup[];
}

const CONCENTRATION_TOP_N = 3;

export function KpiCards({ totalInvoices, totalValue, averageValue, uniqueClients, clients }: Props) {
  const topN = clients.slice(0, CONCENTRATION_TOP_N);
  const topNValue = topN.reduce((sum, c) => sum + c.totalValue, 0);
  const concentrationPct = totalValue > 0 ? (topNValue / totalValue) * 100 : 0;

  const tiles = [
    { label: "Notas fiscais", value: formatInteger(totalInvoices) },
    { label: "Valor total", value: formatCurrency(totalValue) },
    { label: "Valor medio por nota", value: formatCurrency(averageValue) },
    { label: "Clientes unicos", value: formatInteger(uniqueClients) },
    {
      label: `Concentracao (top ${Math.min(CONCENTRATION_TOP_N, clients.length)})`,
      value: clients.length > 0 ? `${concentrationPct.toFixed(0)}%` : "-",
    },
  ];

  return (
    <div className="kpi-grid">
      {tiles.map((t) => (
        <div className="kpi-tile" key={t.label}>
          <div className="label">{t.label}</div>
          <div className="value">{t.value}</div>
        </div>
      ))}
    </div>
  );
}
