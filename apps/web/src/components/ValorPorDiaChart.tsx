import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  TooltipProps,
  XAxis,
  YAxis,
} from "recharts";
import { formatCurrency, formatDateBr, formatInteger } from "../format";

interface Props {
  byDay: { date: string; total: number; count: number }[];
}

function ChartTooltip({ active, payload, label }: TooltipProps<number, string>) {
  if (!active || !payload?.length) return null;
  const row = payload[0].payload as { date: string; total: number; count: number };
  return (
    <div className="chart-tooltip">
      <div className="tt-title">{formatDateBr(label as string)}</div>
      <div className="tt-row">Valor: {formatCurrency(row.total)}</div>
      <div className="tt-row">Notas: {formatInteger(row.count)}</div>
    </div>
  );
}

export function ValorPorDiaChart({ byDay }: Props) {
  if (byDay.length === 0) {
    return <div className="empty-state">Sem dados para o periodo/filtro selecionado.</div>;
  }

  return (
    <ResponsiveContainer width="100%" height={280}>
      <LineChart data={byDay} margin={{ left: 8, right: 16 }}>
        <CartesianGrid vertical={false} stroke="var(--gridline)" />
        <XAxis
          dataKey="date"
          tickFormatter={formatDateBr}
          stroke="var(--baseline)"
          tick={{ fill: "var(--text-muted)", fontSize: 11 }}
          minTickGap={24}
        />
        <YAxis
          tickFormatter={(v) => formatCurrency(v)}
          width={80}
          stroke="var(--baseline)"
          tick={{ fill: "var(--text-muted)", fontSize: 11 }}
        />
        <Tooltip content={<ChartTooltip />} cursor={{ stroke: "var(--baseline)" }} />
        <Line
          type="monotone"
          dataKey="total"
          stroke="var(--series-1)"
          strokeWidth={2}
          dot={{ r: 3, fill: "var(--series-1)" }}
          activeDot={{ r: 5 }}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}
