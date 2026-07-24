import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  TooltipProps,
  XAxis,
  YAxis,
} from "recharts";
import type { ClientGroup } from "@relatorio-tecc/parser";
import { formatCurrency, formatInteger } from "../format";

interface Props {
  clients: ClientGroup[];
}

function ChartTooltip({ active, payload }: TooltipProps<number, string>) {
  if (!active || !payload?.length) return null;
  const row = payload[0].payload as ClientGroup;
  return (
    <div className="chart-tooltip">
      <div className="tt-title">{row.displayName}</div>
      <div className="tt-row">Valor total: {formatCurrency(row.totalValue)}</div>
      <div className="tt-row">Notas: {formatInteger(row.invoiceCount)}</div>
      <div className="tt-row">Valor medio: {formatCurrency(row.averageValue)}</div>
    </div>
  );
}

function truncate(name: string, max = 22): string {
  return name.length > max ? `${name.slice(0, max - 1)}...` : name;
}

export function TopClientsChart({ clients }: Props) {
  const top = clients.slice(0, 8).map((c) => ({ ...c, label: truncate(c.displayName) }));

  if (top.length === 0) {
    return <div className="empty-state">Sem dados para o periodo/filtro selecionado.</div>;
  }

  return (
    <ResponsiveContainer width="100%" height={280}>
      <BarChart data={top} layout="vertical" margin={{ left: 8, right: 16 }}>
        <CartesianGrid horizontal={false} stroke="var(--gridline)" />
        <XAxis
          type="number"
          tickFormatter={(v) => formatCurrency(v)}
          stroke="var(--baseline)"
          tick={{ fill: "var(--text-muted)", fontSize: 11 }}
        />
        <YAxis
          type="category"
          dataKey="label"
          width={150}
          stroke="var(--baseline)"
          tick={{ fill: "var(--text-secondary)", fontSize: 12 }}
        />
        <Tooltip content={<ChartTooltip />} cursor={{ fill: "var(--series-1-soft)" }} />
        <Bar dataKey="totalValue" fill="var(--series-1)" radius={[0, 4, 4, 0]} maxBarSize={22} />
      </BarChart>
    </ResponsiveContainer>
  );
}
