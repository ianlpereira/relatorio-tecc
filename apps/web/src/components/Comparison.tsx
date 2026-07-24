import { useRef } from "react";
import type { CompareResult } from "@relatorio-tecc/parser";
import {
  formatCurrency,
  formatDateBr,
  formatInteger,
  formatSignedCurrency,
  formatSignedInteger,
  formatSignedPercent,
} from "../format";

export interface PeriodSummary {
  totalInvoices: number;
  totalValue: number;
  uniqueClients: number;
  from: string;
  to: string;
}

interface Props {
  summaryA: PeriodSummary;
  summaryB: PeriodSummary | null;
  compareResult: CompareResult | null;
  busy: boolean;
  error: string | null;
  onSelectFile: (file: File) => void;
  onRemove: () => void;
}

const STATUS_LABEL: Record<string, string> = {
  new: "Novo",
  lost: "Perdido",
  common: "Comum",
};

function DeltaBadge({ value, text }: { value: number; text: string }) {
  const cls = value > 0 ? "delta-up" : value < 0 ? "delta-down" : "delta-flat";
  const arrow = value > 0 ? "▲" : value < 0 ? "▼" : "–";
  return (
    <span className={cls}>
      {arrow} {text}
    </span>
  );
}

export function Comparison({
  summaryA,
  summaryB,
  compareResult,
  busy,
  error,
  onSelectFile,
  onRemove,
}: Props) {
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <div className="chart-card compare-card">
      <div className="compare-header">
        <h2>Comparacao entre periodos/arquivos</h2>
        {summaryB && (
          <button className="btn" onClick={onRemove}>
            Remover comparacao
          </button>
        )}
      </div>

      {!summaryB ? (
        <div className="compare-upload">
          <p>
            Envie um segundo PDF (outro periodo ou mes) para comparar com o arquivo atual (
            {formatDateBr(summaryA.from)} a {formatDateBr(summaryA.to)}, {formatInteger(summaryA.totalInvoices)}{" "}
            notas).
          </p>
          <button
            className="btn btn-primary"
            disabled={busy}
            onClick={() => inputRef.current?.click()}
          >
            {busy ? "Processando..." : "Selecionar arquivo para comparar"}
          </button>
          <input
            ref={inputRef}
            type="file"
            accept="application/pdf"
            hidden
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) onSelectFile(file);
              e.target.value = "";
            }}
          />
          {error && <div className="error-banner">{error}</div>}
        </div>
      ) : (
        <>
          <div className="compare-periods">
            <div>
              <span className="compare-period-label period-a">A</span> {formatDateBr(summaryA.from)} -{" "}
              {formatDateBr(summaryA.to)} - {formatInteger(summaryA.totalInvoices)} notas
            </div>
            <div>
              <span className="compare-period-label period-b">B</span> {formatDateBr(summaryB.from)} -{" "}
              {formatDateBr(summaryB.to)} - {formatInteger(summaryB.totalInvoices)} notas
            </div>
          </div>

          <div className="kpi-grid">
            <div className="kpi-tile">
              <div className="label">Valor total (B)</div>
              <div className="value">{formatCurrency(summaryB.totalValue)}</div>
              <DeltaBadge
                value={summaryB.totalValue - summaryA.totalValue}
                text={`${formatSignedCurrency(summaryB.totalValue - summaryA.totalValue)} (${formatSignedPercent(
                  summaryA.totalValue !== 0
                    ? ((summaryB.totalValue - summaryA.totalValue) / summaryA.totalValue) * 100
                    : null
                )})`}
              />
            </div>
            <div className="kpi-tile">
              <div className="label">Notas fiscais (B)</div>
              <div className="value">{formatInteger(summaryB.totalInvoices)}</div>
              <DeltaBadge
                value={summaryB.totalInvoices - summaryA.totalInvoices}
                text={formatSignedInteger(summaryB.totalInvoices - summaryA.totalInvoices)}
              />
            </div>
            <div className="kpi-tile">
              <div className="label">Clientes unicos (B)</div>
              <div className="value">{formatInteger(summaryB.uniqueClients)}</div>
              <DeltaBadge
                value={summaryB.uniqueClients - summaryA.uniqueClients}
                text={formatSignedInteger(summaryB.uniqueClients - summaryA.uniqueClients)}
              />
            </div>
          </div>

          <div className="table-card">
            <table>
              <thead>
                <tr>
                  <th style={{ textAlign: "left" }}>Cliente</th>
                  <th>Status</th>
                  <th>Valor A</th>
                  <th>Valor B</th>
                  <th>Variacao</th>
                  <th>Notas A</th>
                  <th>Notas B</th>
                </tr>
              </thead>
              <tbody>
                {(compareResult?.rows ?? []).map((r) => (
                  <tr key={r.key}>
                    <td style={{ textAlign: "left" }} className="client-name">
                      {r.displayName}
                    </td>
                    <td>
                      <span className={`status-badge status-${r.status}`}>{STATUS_LABEL[r.status]}</span>
                    </td>
                    <td>{formatCurrency(r.totalA)}</td>
                    <td>{formatCurrency(r.totalB)}</td>
                    <td>
                      <DeltaBadge
                        value={r.deltaValue}
                        text={`${formatSignedCurrency(r.deltaValue)} (${formatSignedPercent(r.deltaValuePct)})`}
                      />
                    </td>
                    <td>{formatInteger(r.countA)}</td>
                    <td>{formatInteger(r.countB)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
