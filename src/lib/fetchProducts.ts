import Papa from "papaparse";
import { normalizePack, parseVariant } from "./parseVariant";

export interface Product {
  cat: string;
  brand: string;
  name: string;
  variant: string;
  price: number;
  keterangan: string;
  /** Ukuran kemasan hasil pecahan kolom variant, mis. "20kg" */
  size: string;
  /** Daftar rasa hasil pecahan kolom variant, mis. ["Tuna", "Salmon"] */
  flavors: string[];
  /** Info isi per dus yang sudah diseragamkan, mis. "Isi 6 pcs" */
  pack: string;
}

const GOOGLE_SHEETS_CSV_URL =
  "https://docs.google.com/spreadsheets/d/e/2PACX-1vSCbisEyweutBA9wwg0rCzoBN6eGiNMHmgjaMg29uFjt_P6WDOhUv6ljIug1eYdPMWH-lxEbngFx5RR/pub?gid=0&single=true&output=csv";

/** Ubah teks CSV dari Google Sheets menjadi daftar produk. */
export function parseProductsCsv(text: string): Product[] {
  const { data } = Papa.parse<string[]>(text.replace(/^\uFEFF/, ""), { skipEmptyLines: "greedy" });
  if (data.length < 2) return [];

  const headers = data[0].map((h) => h.trim().toLowerCase());
  const col = (key: string) => headers.indexOf(key);
  const idx = {
    cat: col("cat"),
    brand: col("brand"),
    name: col("name"),
    variant: col("variant"),
    price: col("price"),
    keterangan: col("keterangan"),
  };

  // Kolom wajib hilang → format spreadsheet berubah; lebih baik error jelas daripada daftar kosong.
  if (idx.name === -1) throw new Error("Kolom 'name' tidak ditemukan di spreadsheet");

  const cell = (row: string[], i: number) => (i === -1 ? "" : (row[i] ?? "").trim());
  const products: Product[] = [];

  for (const row of data.slice(1)) {
    const name = cell(row, idx.name);
    if (!name) continue; // lewati baris kosong

    // Harga: ambil angkanya saja; "Hubungi Admin" dan sejenisnya menjadi 0
    const priceNum = parseInt(cell(row, idx.price).replace(/[^0-9]/g, ""), 10);
    const variant = cell(row, idx.variant);
    const keterangan = cell(row, idx.keterangan);
    const { size, flavors } = parseVariant(variant);

    products.push({
      cat: cell(row, idx.cat),
      brand: cell(row, idx.brand),
      name,
      variant,
      price: Number.isNaN(priceNum) ? 0 : priceNum,
      keterangan,
      size,
      flavors,
      pack: normalizePack(keterangan),
    });
  }

  return products;
}

/**
 * Ambil produk dari Google Sheets. Melempar error bila jaringan / respons gagal,
 * supaya pemanggil bisa menampilkan pesan yang tepat (bukan "produk kosong").
 */
export async function fetchProducts(): Promise<Product[]> {
  const res = await fetch(GOOGLE_SHEETS_CSV_URL, { cache: "no-store" });
  if (!res.ok) throw new Error(`Spreadsheet tidak bisa diakses (HTTP ${res.status})`);
  return parseProductsCsv(await res.text());
}

export function formatRupiah(price: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(price);
}
