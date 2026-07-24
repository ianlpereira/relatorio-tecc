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
import type { PaymentMethodStat } from "@relatorio-tecc/parser";
import { formatCurrency, formatInteger } from "../format";

interface Props {
  data: PaymentMethodStat[];
}

function ChartTooltip({ active, payload }: TooltipProps<number, string>) {
  if (!active || !payload?.length) return null;
  const row = payload[0].payload as PaymentMethodStat;
  return (
    <div className="chart-tooltip">
      <div className="tt-title">{row.method}</div>
      <div className="tt-row">Valor: {formatCurrency(row.total)}</div>
      <div className="tt-row">Notas: {formatInteger(row.count)}</div>
    </div>
  );
}

const MAX_METHODS = 8;

export function PaymentMethodChart({ data }: Props) {
  const top = data.slice(0, MAX_METHODS);
  const rest = data.slice(MAX_METHODS);
  const chartData =
    rest.length > 0
      ? [
          ...top,
          {
            method: "Outros",
            total: rest.reduce((sum, d) => sum + d.total, 0),
            count: rest.reduce((sum, d) => sum + d.count, 0),
          },
        ]
      : top;

  if (chartData.length === 0) {
    return <div className="empty-state">Sem dados para o periodo/filtro selecionado.</div>;
  }

  return (
    <ResponsiveContainer width="100%" height={280}>
      <BarChart data={chartData} layout="vertical" margin={{ left: 8, right: 16 }}>
        <CartesianGrid horizontal={false} stroke="var(--gridline)" />
        <XAxis
          type="number"
          tickFormatter={(v) => formatCurrency(v)}
          stroke="var(--baseline)"
          tick={{ fill: "var(--text-muted)", fontSize: 11 }}
        />
        <YAxis
          type="category"
          dataKey="method"
          width={90}
          stroke="var(--baseline)"
          tick={{ fill: "var(--text-secondary)", fontSize: 12 }}
        />
        <Tooltip content={<ChartTooltip />} cursor={{ fill: "var(--series-1-soft)" }} />
        <Bar dataKey="total" fill="var(--series-1)" radius={[0, 4, 4, 0]} maxBarSize={22} />
      </BarChart>
    </ResponsiveContainer>
  );
}
