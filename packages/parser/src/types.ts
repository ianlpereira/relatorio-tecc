export interface Invoice {
  date: string; // ISO yyyy-mm-dd
  nfNumber: string;
  clientCode: string;
  clientNameRaw: string;
  cnpj: string;
  cnpjRoot: string; // first 8 digits, identifies the company regardless of branch/filial
  uf: string;
  paymentMethod: string;
  cfop: string;
  discount: number;
  total: number;
}

export interface ClientGroup {
  key: string; // cnpjRoot
  displayName: string;
  cnpjRoot: string;
  variants: string[]; // distinct raw name spellings merged into this group
  invoiceCount: number;
  totalValue: number;
  averageValue: number;
  firstDate: string;
  lastDate: string;
}

export interface ParseResult {
  invoices: Invoice[];
  warnings: string[];
}

export interface AggregateOptions {
  from?: string; // ISO yyyy-mm-dd, inclusive
  to?: string; // ISO yyyy-mm-dd, inclusive
  clientSearch?: string;
}

export interface PaymentMethodStat {
  method: string;
  total: number;
  count: number;
}

export interface AggregateResult {
  clients: ClientGroup[];
  totalInvoices: number;
  totalValue: number;
  averageValue: number;
  uniqueClients: number;
  byDay: { date: string; total: number; count: number }[];
  byPaymentMethod: PaymentMethodStat[];
}

export interface ClientComparisonRow {
  key: string; // cnpjRoot
  displayName: string;
  totalA: number;
  totalB: number;
  deltaValue: number;
  deltaValuePct: number | null; // null when totalA is 0 (can't compute a percentage change)
  countA: number;
  countB: number;
  deltaCount: number;
  status: "new" | "lost" | "common"; // relative to A: "new" only in B, "lost" only in A
}

export interface CompareResult {
  rows: ClientComparisonRow[];
  totalA: number;
  totalB: number;
  countA: number;
  countB: number;
}
