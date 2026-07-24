import { useMemo, useState } from "react";
import { aggregate, filterInvoices, parseInvoicePdf, type Invoice } from "@relatorio-tecc/parser";
import { FileDropzone } from "./components/FileDropzone";
import { Filters } from "./components/Filters";
import { KpiCards } from "./components/KpiCards";
import { TopClientsChart } from "./components/TopClientsChart";
import { ValorPorDiaChart } from "./components/ValorPorDiaChart";
import { ClientTable } from "./components/ClientTable";

export default function App() {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [warnings, setWarnings] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [search, setSearch] = useState("");

  const dateBounds = useMemo(() => {
    if (invoices.length === 0) return { min: "", max: "" };
    let min = invoices[0].date;
    let max = invoices[0].date;
    for (const inv of invoices) {
      if (inv.date < min) min = inv.date;
      if (inv.date > max) max = inv.date;
    }
    return { min, max };
  }, [invoices]);

  const filterOptions = useMemo(
    () => ({ from: from || undefined, to: to || undefined, clientSearch: search || undefined }),
    [from, to, search]
  );

  const result = useMemo(() => aggregate(invoices, filterOptions), [invoices, filterOptions]);

  const filteredInvoices = useMemo(
    () => filterInvoices(invoices, filterOptions),
    [invoices, filterOptions]
  );

  async function handleFile(file: File) {
    setBusy(true);
    setError(null);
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

  function resetFilters() {
    setFrom("");
    setTo("");
    setSearch("");
  }

  function clearData() {
    setInvoices([]);
    setWarnings([]);
    setError(null);
    resetFilters();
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
          </div>

          <ClientTable clients={result.clients} invoices={filteredInvoices} />
        </>
      )}
    </div>
  );
}
