import type { Invoice, ParseResult } from "./types";

// Example source line (columns reconstructed from the PDF's fixed-width table):
// 01/07/26 000021099 47395-L BARABERINO LTDA 02434047000199 MA VEND 5656 0,00 861,00 0,00 0,00 0,00 0,00 0,00 0,00
const ROW_RE =
  /^(\d{2}\/\d{2}\/\d{2})\s+(\d{5,9})\s+(.+?)\s+(\d{14})\s+([A-Z]{2})\s+(\S+)\s+(\d{3,4})\s+([\d.,]+)\s+([\d.,]+)\s+([\d.,]+)\s+([\d.,]+)\s+([\d.,]+)\s+([\d.,]+)\s+([\d.,]+)\s+([\d.,]+)\s*$/;

const CLIENT_RE = /^(\d+)-(.+)$/;

function parseBrNumber(raw: string): number {
  const normalized = raw.replace(/\./g, "").replace(",", ".");
  const value = Number.parseFloat(normalized);
  return Number.isFinite(value) ? value : 0;
}

function parseBrDate(raw: string): string {
  const [dd, mm, yy] = raw.split("/");
  const year = 2000 + Number.parseInt(yy, 10);
  return `${year}-${mm}-${dd}`;
}

export function parseInvoiceLines(lines: string[]): ParseResult {
  const invoices: Invoice[] = [];
  const warnings: string[] = [];

  for (const line of lines) {
    const match = ROW_RE.exec(line);
    if (!match) continue;

    const [
      ,
      date,
      nfNumber,
      clientRaw,
      cnpj,
      uf,
      paymentMethod,
      cfop,
      discount,
      total,
    ] = match;

    const clientMatch = CLIENT_RE.exec(clientRaw.trim());
    const clientCode = clientMatch ? clientMatch[1] : "";
    const clientNameRaw = (clientMatch ? clientMatch[2] : clientRaw).trim();

    if (cnpj.length !== 14) {
      warnings.push(`Linha ignorada (CNPJ invalido): ${line}`);
      continue;
    }

    invoices.push({
      date: parseBrDate(date),
      nfNumber,
      clientCode,
      clientNameRaw,
      cnpj,
      cnpjRoot: cnpj.slice(0, 8),
      uf,
      paymentMethod,
      cfop,
      discount: parseBrNumber(discount),
      total: parseBrNumber(total),
    });
  }

  if (invoices.length === 0) {
    warnings.push(
      "Nenhuma linha de nota fiscal reconhecida. Verifique se o PDF segue o layout esperado (Relacao de NF de Saida)."
    );
  }

  return { invoices, warnings };
}
