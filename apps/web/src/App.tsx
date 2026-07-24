import { useMemo, useState } from "react";
import {
  aggregate,
  compareClientGroups,
  filterInvoices,
  parseInvoicePdf,
  type Invoice,
} from "@relatorio-tecc/parser";
import { FileDropzone } from "./components/FileDropzone";
import { Filters } from "./components/Filters";
import { KpiCards } from "./components/KpiCards";
import { TopClientsChart } from "./components/TopClientsChart";
import { ValorPorDiaChart } from "./components/ValorPorDiaChart";
import { PaymentMethodChart } from "./components/PaymentMethodChart";
import { ClientTable } from "./components/ClientTable";
import { Comparison, type PeriodSummary } from "./components/Comparison";
import { computeDateBounds } from "./dateBounds";
import { clientsToCsv, downloadCsv } from "./csv";

function mergeInvoices(
  existing: Invoice[],
  incoming: Invoice[]
): { merged: Invoice[]; added: number; duplicates: number } {
  const byNfNumber = new Map(existing.map((inv) => [inv.nfNumber, inv]));
  let added = 0;
  let duplicates = 0;
  for (const inv of incoming) {
    if (byNfNumber.has(inv.nfNumber)) {
      duplicates += 1;
      continue;
    }
    byNfNumber.set(inv.nfNumber, inv);
    added += 1;
  }
  return { merged: [...byNfNumber.values()], added, duplicates };
}

export default function App() {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [warnings, setWarnings] = useState<string[]>([]);
  const [info, setInfo] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [search, setSearch] = useState("");

  const [compareInvoices, setCompareInvoices] = useState<Invoice[] | null>(null);
  const [compareBusy, setCompareBusy] = useState(false);
  const [compareError, setCompareError] = useState<string | null>(null);

  const dateBounds = useMemo(() => computeDateBounds(invoices), [invoices]);

  const filterOptions = useMemo(
    () => ({ from: from || undefined, to: to || undefined, clientSearch: search || undefined }),
    [from, to, search]
  );

  const result = useMemo(() => aggregate(invoices, filterOptions), [invoices, filterOptions]);

  const filteredInvoices = useMemo(
    () => filterInvoices(invoices, filterOptions),
    [invoices, filterOptions]
  );

  const mainFullAggregate = useMemo(() => aggregate(invoices), [invoices]);
  const compareBounds = useMemo(() => computeDateBounds(compareInvoices ?? []), [compareInvoices]);
  const compareAggregateResult = useMemo(
    () => (compareInvoices ? aggregate(compareInvoices) : null),
    [compareInvoices]
  );
  const compareResult = useMemo(
    () =>
      compareAggregateResult
        ? compareClientGroups(mainFullAggregate.clients, compareAggregateResult.clients)
        : null,
    [mainFullAggregate, compareAggregateResult]
  );

  const summaryA: PeriodSummary = {
    totalInvoices: mainFullAggregate.totalInvoices,
    totalValue: mainFullAggregate.totalValue,
    uniqueClients: mainFullAggregate.uniqueClients,
    from: dateBounds.min,
    to: dateBounds.max,
  };
  const summaryB: PeriodSummary | null = compareAggregateResult
    ? {
        totalInvoices: compareAggregateResult.totalInvoices,
        totalValue: compareAggregateResult.totalValue,
        uniqueClients: compareAggregateResult.uniqueClients,
        from: compareBounds.min,
        to: compareBounds.max,
      }
    : null;

  async function handleFile(file: File) {
    setBusy(true);
    setError(null);
    setInfo(null);
    try {
      const buffer = await file.arrayBuffer();
      const { invoices: parsed, warnings: parseWarnings } = await parseInvoicePdf(buffer);
      if (parsed.length === 0) {
        setError(
          "Nao foi possivel encontrar notas fiscais neste PDF. Verifique se o arquivo segue o layout esperado."
        );
        setBusy(false);
        return;
      }
      setInvoices(parsed);
      setWarnings(parseWarnings);
      setFrom("");
      setTo("");
      setSearch("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao processar o PDF.");
    } finally {
      setBusy(false);
    }
  }

  async function handleAddFile(file: File) {
    setBusy(true);
    setError(null);
    setInfo(null);
    try {
      const buffer = await file.arrayBuffer();
      const { invoices: parsed, warnings: parseWarnings } = await parseInvoicePdf(buffer);
      if (parsed.length === 0) {
        setError(
          "Nao foi possivel encontrar notas fiscais neste PDF. Verifique se o arquivo segue o layout esperado."
        );
        return;
      }
      const { merged, added, duplicates } = mergeInvoices(invoices, parsed);
      setInvoices(merged);
      setWarnings(parseWarnings);
      setInfo(
        `${added} nota(s) adicionada(s)` +
          (duplicates > 0 ? `, ${duplicates} ja existente(s) foram ignoradas.` : ".")
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao processar o PDF.");
    } finally {
      setBusy(false);
    }
  }

  async function handleCompareFile(file: File) {
    setCompareBusy(true);
    setCompareError(null);
    try {
      const buffer = await file.arrayBuffer();
      const { invoices: parsed } = await parseInvoicePdf(buffer);
      if (parsed.length === 0) {
        setCompareError(
          "Nao foi possivel encontrar notas fiscais neste PDF. Verifique se o arquivo segue o layout esperado."
        );
        return;
      }
      setCompareInvoices(parsed);
    } catch (err) {
      setCompareError(err instanceof Error ? err.message : "Erro ao processar o PDF.");
    } finally {
      setCompareBusy(false);
    }
  }

  function removeComparison() {
    setCompareInvoices(null);
    setCompareError(null);
  }

  function resetFilters() {
    setFrom("");
    setTo("");
    setSearch("");
  }

  function clearData() {
    setInvoices([]);
    setWarnings([]);
    setInfo(null);
    setError(null);
    resetFilters();
    removeComparison();
  }

  function handleExportCsv() {
    downloadCsv("clientes.csv", clientsToCsv(result.clients));
  }

  return (
    <div className="app">
      <div className="app-header">
        <div>
          <h1>Dashboard de Notas Fiscais - TECC</h1>
          <div className="subtitle">Envie o PDF de relacao de NF de saida para ver clientes, periodo, valores e quantidade</div>
        </div>
        <div className="ephemeral-note">Os dados ficam somente nesta aba e somem ao recarregar a pagina.</div>
      </div>

      {error && <div className="error-banner">{error}</div>}
      {info && <div className="info-banner">{info}</div>}

      {invoices.length === 0 ? (
        <FileDropzone onFile={handleFile} busy={busy} />
      ) : (
        <>
          <Filters
            from={from}
            to={to}
            search={search}
            minDate={dateBounds.min}
            maxDate={dateBounds.max}
            onFromChange={setFrom}
            onToChange={setTo}
            onSearchChange={setSearch}
            onReset={resetFilters}
            onClearData={clearData}
            onAddFile={handleAddFile}
            onExportCsv={handleExportCsv}
          />

          {warnings.length > 0 && (
            <div className="error-banner">
              {warnings.length} linha(s) do PDF nao puderam ser lidas e foram ignoradas.
            </div>
          )}

          <KpiCards
            totalInvoices={result.totalInvoices}
            totalValue={result.totalValue}
            averageValue={result.averageValue}
            uniqueClients={result.uniqueClients}
            clients={result.clients}
          />

          <div className="charts-grid">
            <div className="chart-card">
              <h2>Top clientes por valor</h2>
              <TopClientsChart clients={result.clients} />
            </div>
            <div className="chart-card">
              <h2>Valor por dia</h2>
              <ValorPorDiaChart byDay={result.byDay} />
            </div>
            <div className="chart-card">
              <h2>Valor por forma de pagamento</h2>
              <PaymentMethodChart data={result.byPaymentMethod} />
            </div>
          </div>

          <ClientTable clients={result.clients} invoices={filteredInvoices} />

          <Comparison
            summaryA={summaryA}
            summaryB={summaryB}
            compareResult={compareResult}
            busy={compareBusy}
            error={compareError}
            onSelectFile={handleCompareFile}
            onRemove={removeComparison}
          />
        </>
      )}
    </div>
  );
}
