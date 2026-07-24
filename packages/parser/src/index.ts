import { extractTextLinesFromPdf } from "./pdfText";
import { parseInvoiceLines } from "./parseRows";
import type { ParseResult } from "./types";

export * from "./types";
export { parseInvoiceLines } from "./parseRows";
export { aggregate, filterInvoices } from "./aggregate";
export { compareClientGroups } from "./compare";
export { extractTextLinesFromPdf } from "./pdfText";

export async function parseInvoicePdf(data: ArrayBuffer | Uint8Array): Promise<ParseResult> {
  const lines = await extractTextLinesFromPdf(data);
  return parseInvoiceLines(lines);
}
