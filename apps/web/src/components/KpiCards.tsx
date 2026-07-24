import { formatCurrency, formatInteger } from "../format";

interface Props {
  totalInvoices: number;
  totalValue: number;
  averageValue: number;
  uniqueClients: number;
}

export function KpiCards({ totalInvoices, totalValue, averageValue, uniqueClients }: Props) {
  const tiles = [
    { label: "Notas fiscais", value: formatInteger(totalInvoices) },
    { label: "Valor total", value: formatCurrency(totalValue) },
    { label: "Valor medio por nota", value: formatCurrency(averageValue) },
    { label: "Clientes unicos", value: formatInteger(uniqueClients) },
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
