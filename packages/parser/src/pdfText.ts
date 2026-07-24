import type { PDFDocumentProxy } from "pdfjs-dist";
import type { TextItem } from "pdfjs-dist/types/src/display/api";

interface PositionedItem {
  x: number;
  y: number;
  str: string;
}

/**
 * pdf.js splits each row into several text runs with independent x/y
 * transforms. Rows in this report never wrap across pages, so grouping
 * runs whose y-coordinate falls within a small tolerance reconstructs
 * each printed line, then sorting by x restores left-to-right column order.
 */
async function extractLines(doc: PDFDocumentProxy): Promise<string[]> {
  const lines: string[] = [];

  for (let pageNum = 1; pageNum <= doc.numPages; pageNum++) {
    const page = await doc.getPage(pageNum);
    const content = await page.getTextContent();

    const items: PositionedItem[] = content.items
      .filter((item): item is TextItem => "str" in item)
      .map((item) => ({
        x: item.transform[4],
        y: item.transform[5],
        str: item.str,
      }));

    const rows = new Map<number, PositionedItem[]>();
    const Y_TOLERANCE = 2;

    for (const item of items) {
      if (!item.str.trim()) continue;
      let bucket = [...rows.keys()].find((y) => Math.abs(y - item.y) <= Y_TOLERANCE);
      if (bucket === undefined) {
        bucket = item.y;
        rows.set(bucket, []);
      }
      rows.get(bucket)!.push(item);
    }

    const sortedY = [...rows.keys()].sort((a, b) => b - a);
    for (const y of sortedY) {
      const rowItems = rows.get(y)!.sort((a, b) => a.x - b.x);
      lines.push(rowItems.map((i) => i.str).join(" ").replace(/\s+/g, " ").trim());
    }
  }

  return lines;
}

export async function extractTextLinesFromPdf(data: ArrayBuffer | Uint8Array): Promise<string[]> {
  const pdfjs = await import("pdfjs-dist");
  pdfjs.GlobalWorkerOptions.workerSrc = new URL(
    "pdfjs-dist/build/pdf.worker.mjs",
    import.meta.url
  ).toString();

  const doc = await pdfjs.getDocument({ data }).promise;
  try {
    return await extractLines(doc);
  } finally {
    await doc.destroy();
  }
}
