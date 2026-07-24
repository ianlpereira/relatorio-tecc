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

export interface AggregateResult {
  clients: ClientGroup[];
  totalInvoices: number;
  totalValue: number;
  averageValue: number;
  uniqueClients: number;
  byDay: { date: string; total: number; count: number }[];
}
