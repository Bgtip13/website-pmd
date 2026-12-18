import type { RowInput } from "jspdf-autotable";
import type { Product } from "@/lib/fetchProducts";
import { getBrandLogo } from "@/lib/brandLogos";
import { groupByBrand, sortCategoriesForPdf } from "@/lib/categories";
import { COMPANY, SALES, SUPERVISOR, formatPhoneLocal } from "@/lib/contacts";

/* Rupiah tanpa karakter khusus — aman untuk font helvetica di PDF */
function formatRupiahPlain(price: number): string {
  return "Rp " + price.toLocaleString("id-ID");
}

/* ─── Gambar untuk PDF ───
 * jsPDF tidak bisa memakai elemen <img> langsung (ia mencoba XHR sinkron dan
 * gagal), jadi gambar diambil sebagai data URL lalu ditempel ke PDF.
 */
type PdfImage = {
  dataUrl: string;
  format: "PNG" | "JPEG" | "WEBP";
  width: number;
  height: number;
};

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}

function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Gambar gagal dimuat: ${src}`));
    img.src = src;
  });
}

/** Ambil gambar dari /public apa adanya — dipakai untuk logo kop surat. */
async function fetchPdfImage(src: string): Promise<PdfImage | null> {
  try {
    const res = await fetch(src, { cache: "force-cache" });
    if (!res.ok) return null;

    const blob = await res.blob();
    const format: PdfImage["format"] = blob.type.includes("jpeg")
      ? "JPEG"
      : blob.type.includes("webp")
        ? "WEBP"
        : "PNG";

    const dataUrl = await blobToDataUrl(blob);
    const img = await loadImageElement(dataUrl);
    const width = img.naturalWidth || img.width;
    const height = img.naturalHeight || img.height;
    if (!width || !height) return null;

    return { dataUrl, format, width, height };
  } catch {
    return null;
  }
}

/** Logo brand diperkecil dulu (tinggi maks 48 px) supaya PDF tidak membengkak. */
async function fetchSmallLogo(
  src: string,
  targetHeight = 48
): Promise<PdfImage | null> {
  try {
    const res = await fetch(src, { cache: "force-cache" });
    if (!res.ok) return null;

    const blob = await res.blob();
    const original = await loadImageElement(await blobToDataUrl(blob));
    const srcWidth = original.naturalWidth || original.width;
    const srcHeight = original.naturalHeight || original.height;
    if (!srcWidth || !srcHeight) return null;

    const scale = Math.min(1, targetHeight / srcHeight);
    const width = Math.max(1, Math.round(srcWidth * scale));
    const height = Math.max(1, Math.round(srcHeight * scale));

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) return fetchPdfImage(src);

    ctx.drawImage(original, 0, 0, width, height);
    return {
      dataUrl: canvas.toDataURL("image/png"),
      format: "PNG",
      width,
      height,
    };
  } catch {
    return null;
  }
}

const loadPdfLogo = () => fetchPdfImage("/logo.png");

/** Kumpulkan logo semua brand yang muncul di PDF — sekali per brand. */
async function loadBrandLogoMap(
  brands: string[]
): Promise<Map<string, PdfImage>> {
  const unique = Array.from(
    new Set(brands.map((b) => (b || "").trim()).filter(Boolean))
  );

  const entries = await Promise.all(
    unique.map(async (brand) => {
      const src = getBrandLogo(brand);
      if (!src) return null;
      const image = await fetchSmallLogo(src);
      return image ? ([brand, image] as const) : null;
    })
  );

  const map = new Map<string, PdfImage>();
  for (const entry of entries) if (entry) map.set(entry[0], entry[1]);
  return map;
}

/* ─── PDF Generator (PDF asli, bukan HTML) ─── */
export async function generatePDF(products: Product[]) {
  if (products.length === 0) {
    alert("Tidak ada produk untuk diekspor.");
    return;
  }

  // Library dimuat saat tombol diklik → aman untuk SSR / prerender
  const [{ jsPDF }, { autoTable }] = await Promise.all([
    import("jspdf"),
    import("jspdf-autotable"),
  ]);

  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const marginX = 10;
  const bottomSafe = 28;

  /* ── Grouping per kategori ── */
  const grouped: Record<string, Product[]> = {};
  for (const p of products) {
    const cat = (p.cat || "").trim() || "Lainnya";
    if (!grouped[cat]) grouped[cat] = [];
    grouped[cat].push(p);
  }
  const categories = sortCategoriesForPdf(Object.keys(grouped));

  /* ── Kop surat ── */
  const logo = await loadPdfLogo();
  if (logo) {
    try {
      /* Logo diskalakan proporsional di dalam kotak 18 × 18 mm */
      const boxSize = 18;
      const ratio = logo.width / logo.height;
      const drawWidth = ratio >= 1 ? boxSize : boxSize * ratio;
      const drawHeight = ratio >= 1 ? boxSize / ratio : boxSize;

      doc.addImage(
        logo.dataUrl,
        logo.format,
        marginX + (boxSize - drawWidth) / 2,
        8 + (boxSize - drawHeight) / 2,
        drawWidth,
        drawHeight,
        "pmd-logo",
        "FAST"
      );
    } catch {
      /* logo gagal ditempel → PDF tetap dibuat */
    }
  }

  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.setTextColor(5, 120, 85);
  doc.text(COMPANY.name, marginX + 22, 14);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(100, 100, 100);
  doc.text("Supplier Pakan Hewan Kesayangan Lengkap & Cepat", marginX + 22, 19.5);
  doc.text(
    COMPANY.addressShort,
    marginX + 22,
    24
  );
  doc.text(`Email: ${COMPANY.email}`, marginX + 22, 28.5);

  doc.setDrawColor(5, 150, 105);
  doc.setLineWidth(0.5);
  doc.line(marginX, 33, pageWidth - marginX, 33);

  doc.setFontSize(9);
  doc.setTextColor(60, 60, 60);
  doc.text(
    "Daftar Harga Normal - Untuk harga grosir silakan hubungi admin kami",
    marginX,
    39
  );

  /* ── Logo brand untuk baris tabel (diambil sekali per brand) ── */
  const brandLogoMap = await loadBrandLogoMap(products.map((p) => p.brand));

  let cursorY = 46;

  /* ── Tabel per kategori ──
   * Brand jadi baris judul (logo + nama) sekali saja, lalu produk di bawahnya.
   * Rasa ditulis kecil di bawah nama produk, jadi kolom Varian yang dulu
   * sempit tidak diperlukan lagi dan tidak ada teks yang bertumpuk. */
  const COL = { no: 8, name: 98, size: 22, note: 34, price: 28 };
  const PAD = 1.6; // padding sel (mm)
  const ROW_MIN = 7.5;
  const BRAND_ROW_H = 8.5;
  const HEAD_H = 7.5;
  const NAME_PT = 7.8;
  const FLAVOR_PT = 6.6;
  const LINE = 0.3528 * 1.15; // mm per pt, termasuk jarak antarbaris
  const tableTop = 18;
  const pageLimit = pageHeight - bottomSafe;

  type PdfRow =
    | { kind: "brand"; brand: string }
    | {
        kind: "item";
        product: Product;
        no: number;
        nameLines: string[];
        flavorLines: string[];
        height: number;
      };

  const textWidth = COL.name - PAD * 2;

  type PdfItemRow = Extract<PdfRow, { kind: "item" }>;

  const measureItem = (p: Product, no: number): PdfItemRow => {
    doc.setFont("helvetica", "bold");
    doc.setFontSize(NAME_PT);
    const nameLines: string[] = doc
      .splitTextToSize(p.name || "-", textWidth)
      .slice(0, 2);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(FLAVOR_PT);
    const flavorLines: string[] = p.flavors.length
      ? doc.splitTextToSize(p.flavors.join(", "), textWidth)
      : [];

    const content =
      nameLines.length * NAME_PT * LINE +
      (flavorLines.length ? 0.5 + flavorLines.length * FLAVOR_PT * LINE : 0);
    return {
      kind: "item",
      product: p,
      no,
      nameLines,
      flavorLines,
      height: Math.max(ROW_MIN, content + PAD * 2),
    };
  };

  categories.forEach((cat, catIndex) => {
    const items = grouped[cat];

    /* Ukur semua baris dulu. SAFETY menutup selisih kecil antara perkiraan
     * dan hasil autoTable. */
    const SAFETY = 6;
    const groups = groupByBrand(items).map((g) => ({
      brand: g.brand,
      rows: g.items.map(({ p, no }) => measureItem(p, no)),
    }));

    /* Setiap kategori selalu mulai di halaman baru (kategori pertama tetap
     * di halaman 1, di bawah kop surat). */
    if (catIndex > 0) {
      doc.addPage();
      cursorY = tableTop;
    }

    doc.setFont("helvetica", "bold");
    doc.setFontSize(10.5);
    doc.setTextColor(5, 120, 85);
    doc.text(`${cat} (${items.length} produk)`, marginX, cursorY);

    /* Susun baris + perkirakan posisi vertikal supaya judul brand tidak
     * tertinggal sendirian di dasar halaman: kalau brand beserta satu
     * produk pertamanya tidak muat, tabel dilanjutkan di halaman baru. */
    const segments: PdfRow[][] = [[]];
    let simY = cursorY + 2.5 + HEAD_H;

    for (const group of groups) {
      const firstHeight = group.rows[0].height;

      if (simY + BRAND_ROW_H + firstHeight + SAFETY > pageLimit) {
        if (segments[segments.length - 1].length > 0) segments.push([]);
        simY = tableTop + HEAD_H;
      }

      const current = segments[segments.length - 1];
      current.push({ kind: "brand", brand: group.brand });
      simY += BRAND_ROW_H;

      for (const row of group.rows) {
        if (simY + row.height > pageLimit) simY = tableTop + HEAD_H; // autoTable pindah halaman
        current.push(row);
        simY += row.height;
      }
    }

    segments.forEach((rows, segIndex) => {
      if (rows.length === 0) return;

      let startY = cursorY + 2.5;
      if (segIndex > 0) {
        doc.addPage();
        startY = tableTop;
      }

      const body: RowInput[] = rows.map((row) => {
        if (row.kind === "brand") {
          return [
            {
              content: row.brand,
              colSpan: 5,
              styles: {
                fillColor: [232, 245, 240],
                textColor: [4, 95, 70],
                fontStyle: "bold",
                fontSize: 8.5,
                halign: "left",
                minCellHeight: BRAND_ROW_H,
                /* ruang di kiri hanya disisakan kalau brand punya logo */
                cellPadding: {
                  top: PAD,
                  bottom: PAD,
                  left: brandLogoMap.has(row.brand) ? 12 : 3,
                  right: 2,
                },
              },
            },
          ];
        }
        const p = row.product;
        const tall = { minCellHeight: row.height };
        return [
          { content: String(row.no), styles: tall },
          { content: "", styles: tall }, // nama + rasa digambar manual di bawah
          { content: p.size || "-", styles: tall },
          { content: p.pack, styles: tall },
          {
            content: p.price > 0 ? formatRupiahPlain(p.price) : "Hubungi Admin",
            styles: tall,
          },
        ];
      });

      autoTable(doc, {
        startY,
        head: [["No", "Produk", "Ukuran", "Keterangan", "Harga"]],
        body,
        theme: "grid",
        rowPageBreak: "avoid",
        margin: { top: tableTop, right: marginX, bottom: bottomSafe, left: marginX },
        styles: {
          font: "helvetica",
          fontSize: 7.5,
          cellPadding: PAD,
          minCellHeight: ROW_MIN,
          overflow: "linebreak",
          valign: "middle",
          textColor: [40, 40, 40],
          lineColor: [225, 232, 229],
          lineWidth: 0.15,
        },
        headStyles: {
          fillColor: [5, 150, 105],
          textColor: 255,
          fontStyle: "bold",
          fontSize: 7.5,
          halign: "left",
          minCellHeight: HEAD_H,
        },
        columnStyles: {
          0: { cellWidth: COL.no, halign: "center", textColor: [150, 150, 150] },
          1: { cellWidth: COL.name },
          2: { cellWidth: COL.size, fontStyle: "bold" },
          3: { cellWidth: COL.note, fontSize: 7, textColor: [90, 90, 90] },
          4: {
            cellWidth: COL.price,
            halign: "right",
            fontStyle: "bold",
            textColor: [5, 120, 85],
          },
        },
        didParseCell: (data) => {
          if (data.section === "head" && data.column.index === 4) {
            data.cell.styles.halign = "right";
          }
        },
        didDrawCell: (data) => {
          if (data.section !== "body") return;
          const row = rows[data.row.index];
          if (!row) return;

          /* Baris judul brand → logo kecil di kiri */
          if (row.kind === "brand") {
            const image = brandLogoMap.get(row.brand);
            if (!image) return;

            const boxW = 8;
            const boxH = BRAND_ROW_H - 2;
            const ratio = Math.min(boxW / image.width, boxH / image.height);
            if (!Number.isFinite(ratio) || ratio <= 0) return;

            const w = image.width * ratio;
            const h = image.height * ratio;
            try {
              doc.addImage(
                image.dataUrl,
                image.format,
                data.cell.x + 2 + (boxW - w) / 2,
                data.cell.y + (data.cell.height - h) / 2,
                w,
                h,
                `brand-${row.brand}`,
                "FAST"
              );
            } catch {
              /* satu logo gagal → judul brand tetap tampil tanpa logo */
            }
            return;
          }

          /* Kolom Produk → nama tebal + rasa abu-abu kecil di bawahnya */
          if (data.column.index !== 1) return;

          const content =
            row.nameLines.length * NAME_PT * LINE +
            (row.flavorLines.length
              ? 0.5 + row.flavorLines.length * FLAVOR_PT * LINE
              : 0);
          const x = data.cell.x + PAD;
          let y = data.cell.y + (data.cell.height - content) / 2;

          doc.setFont("helvetica", "bold");
          doc.setFontSize(NAME_PT);
          doc.setTextColor(30, 30, 30);
          for (const line of row.nameLines) {
            doc.text(line, x, y, { baseline: "top" });
            y += NAME_PT * LINE;
          }

          if (row.flavorLines.length) {
            y += 0.5;
            doc.setFont("helvetica", "normal");
            doc.setFontSize(FLAVOR_PT);
            doc.setTextColor(115, 115, 115);
            for (const line of row.flavorLines) {
              doc.text(line, x, y, { baseline: "top" });
              y += FLAVOR_PT * LINE;
            }
          }
        },
      });

      const lastTable = (
        doc as unknown as { lastAutoTable?: { finalY?: number } }
      ).lastAutoTable;
      cursorY = (lastTable?.finalY ?? startY) + 9;
    });
  });

  /* ── Footer + nomor halaman di semua halaman ── */
  const totalPages = doc.getNumberOfPages();

  for (let page = 1; page <= totalPages; page++) {
    doc.setPage(page);

    doc.setDrawColor(220, 227, 224);
    doc.setLineWidth(0.2);
    doc.line(marginX, pageHeight - 20, pageWidth - marginX, pageHeight - 20);

    doc.setFont("helvetica", "bold");
    doc.setFontSize(7);
    doc.setTextColor(5, 120, 85);
    doc.text("Untuk harga grosir, silakan hubungi admin kami:", marginX, pageHeight - 15.5);

    doc.setFont("helvetica", "normal");
    doc.setTextColor(110, 110, 110);
    doc.text(
      `Supervisor Sales ${formatPhoneLocal(SUPERVISOR.phone)} | Solo: ${SALES.adelia.name} ${formatPhoneLocal(SALES.adelia.phone)} | DIY: ${SALES.april.name} ${formatPhoneLocal(SALES.april.phone)} | Semarang: ${SALES.fitri.name} ${formatPhoneLocal(SALES.fitri.phone)}`,
      marginX,
      pageHeight - 11.5
    );

    doc.text("CV Prima Mandiri Distribusi", marginX, pageHeight - 6.5);
    doc.text(
      `Halaman ${page} dari ${totalPages}`,
      pageWidth - marginX,
      pageHeight - 6.5,
      { align: "right" }
    );
  }

  /* ── Unduh ── */
  const today = new Date().toISOString().slice(0, 10);
  doc.save(`Price-List-PMD-${today}.pdf`);
}
