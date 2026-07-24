import type { ClientGroup } from "@relatorio-tecc/parser";
import { formatDateBr } from "./format";

function escapeCsvField(value: string): string {
  return /[",;\n]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value;
}

function currencyToCsvNumber(value: number): string {
  return value.toFixed(2).replace(".", ",");
}

// Semicolon-delimited: pt-BR Excel treats "," as the decimal separator, so
// it expects ";" as the field separator for CSV files to open correctly.
export function clientsToCsv(clients: ClientGroup[]): string {
  const header = [
    "Cliente",
    "Quantidade",
    "Valor total",
    "Valor medio",
    "Primeira nota",
    "Ultima nota",
  ];
  const rows = clients.map((c) => [
    c.displayName,
    String(c.invoiceCount),
    currencyToCsvNumber(c.totalValue),
    currencyToCsvNumber(c.averageValue),
    formatDateBr(c.firstDate),
    formatDateBr(c.lastDate),
  ]);
  return [header, ...rows].map((cols) => cols.map(escapeCsvField).join(";")).join("\r\n");
}

export function downloadCsv(filename: string, content: string): void {
  const blob = new Blob(["﻿" + content], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
