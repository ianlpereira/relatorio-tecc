import { describe, expect, it } from "vitest";
import { parseInvoiceLines } from "./parseRows";
import { aggregate } from "./aggregate";
import { compareClientGroups } from "./compare";

const PERIOD_A = [
  // COPA ENERGIA: present in both periods, revenue grows
  "02/07/26 000021102 16022-COPA ENERGIA S A 03237583006874 MA S.RE 5920 0,00 50.000,00 0,00 0,00 0,00 0,00 0,00 0,00",
  // TECC: present only in A (churned client, "lost" in B)
  "03/07/26 000021108 27456-TECC EMPREENDIMENTOS LTDA 07308422000259 MA DINH 5152 0,00 9.549,78 0,00 0,00 0,00 0,00 0,00 0,00",
];

const PERIOD_B = [
  // COPA ENERGIA: same company, revenue grew from 50.000 to 60.000
  "02/08/26 000021302 16022-COPA ENERGIA S A 03237583006874 MA S.RE 5920 0,00 60.000,00 0,00 0,00 0,00 0,00 0,00 0,00",
  // ONM GAS: only appears in B ("new" client)
  "03/08/26 000021309 45233-ONM GAS LTDA 53059948000189 MA DUPL 5656 0,00 5.000,00 0,00 0,00 0,00 0,00 0,00 0,00",
];

describe("compareClientGroups", () => {
  it("marks clients as common, lost or new and computes value/count deltas", () => {
    const a = aggregate(parseInvoiceLines(PERIOD_A).invoices).clients;
    const b = aggregate(parseInvoiceLines(PERIOD_B).invoices).clients;
    const result = compareClientGroups(a, b);

    const copa = result.rows.find((r) => r.key === "03237583");
    expect(copa?.status).toBe("common");
    expect(copa?.totalA).toBeCloseTo(50000);
    expect(copa?.totalB).toBeCloseTo(60000);
    expect(copa?.deltaValue).toBeCloseTo(10000);
    expect(copa?.deltaValuePct).toBeCloseTo(20);

    const tecc = result.rows.find((r) => r.key === "07308422");
    expect(tecc?.status).toBe("lost");
    expect(tecc?.totalB).toBe(0);

    const onm = result.rows.find((r) => r.key === "53059948");
    expect(onm?.status).toBe("new");
    expect(onm?.totalA).toBe(0);
    expect(onm?.deltaValuePct).toBeNull();

    expect(result.totalA).toBeCloseTo(59549.78);
    expect(result.totalB).toBeCloseTo(65000);
  });

  it("sorts rows by absolute value delta descending", () => {
    const a = aggregate(parseInvoiceLines(PERIOD_A).invoices).clients;
    const b = aggregate(parseInvoiceLines(PERIOD_B).invoices).clients;
    const result = compareClientGroups(a, b);
    const deltas = result.rows.map((r) => Math.abs(r.deltaValue));
    const sorted = [...deltas].sort((x, y) => y - x);
    expect(deltas).toEqual(sorted);
  });
});
