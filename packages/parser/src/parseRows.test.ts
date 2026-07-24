import { describe, expect, it } from "vitest";
import { parseInvoiceLines } from "./parseRows";
import { aggregate } from "./aggregate";

const SAMPLE_LINES = [
  "01/07/26 000021099 47395-L BARABERINO LTDA 02434047000199 MA VEND 5656 0,00 861,00 0,00 0,00 0,00 0,00 0,00 0,00",
  "02/07/26 000021102 16022-COPA ENERGIA S A 03237583006874 MA S.RE 5920 0,00 55.530,00 0,00 0,00 0,00 0,00 0,00 0,00",
  "02/07/26 000021107 35921-TECC EMPREENDIMENTOS LTDA 07308422000500 MA DINH 5409 0,00 2.680,64 0,00 0,00 0,00 0,00 0,00 0,00",
  "03/07/26 000021108 27456-TECC EMPREENDIMENTOS LTDA 07308422000259 MA DINH 5152 0,00 9.549,78 0,00 0,00 0,00 0,00 0,00 0,00",
  "07/07/26 000021117 18250-TECC EMPRENDIMENTOS LTDA 07308422000682 MA DINH 5152 0,00 8.209,46 0,00 0,00 0,00 0,00 0,00 0,00",
  "14/07/26 000021168 43641-TECC EMPREENDIMETOS LTDA 07308422000410 MA VEND 5409 0,00 17.759,24 0,00 0,00 0,00 0,00 0,00 0,00",
  "20/07/26 000021197 18338-ASSOCIACAO DE PROTECAO E ASSISTENC 37581847000117 MA VEND 5656 0,00 2.000,00 0,00 0,00 0,00 0,00 0,00 0,00",
  "24/07/26 000021220 24607-DIBRASA-DISTRIBUIDORA BRASIL LTDA. 69387066000425 MA VEND 5656 0,00 125,00 0,00 0,00 0,00 0,00 0,00 0,00",
  "not a data row, should be skipped",
];

describe("parseInvoiceLines", () => {
  it("parses well-formed rows and skips noise", () => {
    const { invoices, warnings } = parseInvoiceLines(SAMPLE_LINES);
    expect(invoices).toHaveLength(8);
    expect(warnings).toHaveLength(0);
  });

  it("converts Brazilian date and currency formats", () => {
    const { invoices } = parseInvoiceLines([SAMPLE_LINES[1]]);
    expect(invoices[0].date).toBe("2026-07-02");
    expect(invoices[0].total).toBeCloseTo(55530.0);
  });

  it("splits client code from name and keeps hyphenated names intact", () => {
    const { invoices } = parseInvoiceLines([SAMPLE_LINES[7]]);
    expect(invoices[0].clientCode).toBe("24607");
    expect(invoices[0].clientNameRaw).toBe("DIBRASA-DISTRIBUIDORA BRASIL LTDA.");
  });

  it("derives an 8-digit CNPJ root", () => {
    const { invoices } = parseInvoiceLines([SAMPLE_LINES[2]]);
    expect(invoices[0].cnpjRoot).toBe("07308422");
  });
});

describe("aggregate", () => {
  it("merges client name typos that share the same CNPJ root", () => {
    const { invoices } = parseInvoiceLines(SAMPLE_LINES);
    const result = aggregate(invoices);

    const tecc = result.clients.find((c) => c.cnpjRoot === "07308422");
    expect(tecc).toBeDefined();
    expect(tecc!.invoiceCount).toBe(4);
    expect(tecc!.variants.sort()).toEqual(
      [
        "TECC EMPREENDIMENTOS LTDA",
        "TECC EMPRENDIMENTOS LTDA",
        "TECC EMPREENDIMETOS LTDA",
      ].sort()
    );
  });

  it("computes totals, averages and per-day breakdown", () => {
    const { invoices } = parseInvoiceLines(SAMPLE_LINES);
    const result = aggregate(invoices);
    expect(result.totalInvoices).toBe(8);
    expect(result.averageValue).toBeCloseTo(result.totalValue / 8);
    expect(result.byDay.find((d) => d.date === "2026-07-02")?.count).toBe(2);
  });

  it("filters by date range and client search", () => {
    const { invoices } = parseInvoiceLines(SAMPLE_LINES);
    const byDate = aggregate(invoices, { from: "2026-07-10", to: "2026-07-31" });
    expect(byDate.totalInvoices).toBe(3);

    const bySearch = aggregate(invoices, { clientSearch: "copa" });
    expect(bySearch.totalInvoices).toBe(1);
  });

  it("breaks totals down by payment method", () => {
    const { invoices } = parseInvoiceLines(SAMPLE_LINES);
    const result = aggregate(invoices);
    const vend = result.byPaymentMethod.find((p) => p.method === "VEND");
    expect(vend).toBeDefined();
    expect(vend!.count).toBe(4);
    expect(result.byPaymentMethod.reduce((s, p) => s + p.count, 0)).toBe(result.totalInvoices);
  });
});
