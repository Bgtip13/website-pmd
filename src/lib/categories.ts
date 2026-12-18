import type { Product } from "./fetchProducts";

/* ─── Urutan kategori sesuai permintaan ─── */
const CATEGORY_ORDER = [
  "DRYFOOD",
  "DRYFOOD FRESHPACK",
  "WETFOOD CAN",
  "WETFOOD POUCH",
  "SNACK",
  "PASIR",
  "TOFU/WOODPELET",
  "ROYAL CANIN",
  "SUSU",
  "OBAT",
  "AKSESORIS",
  "KANDANG",
  "SHAMPO",
];

/* Alias → kategori baku, karena penulisan di spreadsheet bisa bervariasi */
const CATEGORY_ALIASES: Record<string, string> = {
  "dry food": "DRYFOOD",
  dryfood: "DRYFOOD",
  "dry food freshpack": "DRYFOOD FRESHPACK",
  "dry food fresh pack": "DRYFOOD FRESHPACK",
  "dryfood freshpack": "DRYFOOD FRESHPACK",
  "dryfood fresh pack": "DRYFOOD FRESHPACK",
  "wet food can": "WETFOOD CAN",
  "wetfood can": "WETFOOD CAN",
  "wet food pouch": "WETFOOD POUCH",
  "wetfood pouch": "WETFOOD POUCH",
  snack: "SNACK",
  pasir: "PASIR",
  litter: "PASIR",
  "tofu/woodpelet": "TOFU/WOODPELET",
  "tofu/wood pellet": "TOFU/WOODPELET",
  "tofu / woodpelet": "TOFU/WOODPELET",
  "royal canin": "ROYAL CANIN",
  susu: "SUSU",
  obat: "OBAT",
  aksesoris: "AKSESORIS",
  accessories: "AKSESORIS",
  kandang: "KANDANG",
  shampo: "SHAMPO",
};

function categoryRank(cat: string): number {
  const key = cat.toLowerCase().trim();
  const normalized = CATEGORY_ALIASES[key] ?? key.toUpperCase();
  const index = CATEGORY_ORDER.indexOf(normalized);
  return index === -1 ? CATEGORY_ORDER.length : index;
}

/* Kategori yang tidak terdaftar diletakkan di akhir, urut alfabetis */
export function sortCategories(cats: string[]): string[] {
  return [...cats].sort((a, b) => {
    const diff = categoryRank(a) - categoryRank(b);
    return diff !== 0 ? diff : a.localeCompare(b, "id");
  });
}

/* Khusus PDF: urutan sama seperti sortCategories, tetapi AKSESORIS selalu
 * dipindah ke paling akhir (termasuk setelah kategori yang tidak terdaftar). */
function isAccessoriesCategory(cat: string): boolean {
  const key = cat.toLowerCase().trim();
  return (CATEGORY_ALIASES[key] ?? key.toUpperCase()) === "AKSESORIS";
}

export function sortCategoriesForPdf(cats: string[]): string[] {
  const sorted = sortCategories(cats);
  return [
    ...sorted.filter((c) => !isAccessoriesCategory(c)),
    ...sorted.filter((c) => isAccessoriesCategory(c)),
  ];
}

/* Kelompokkan produk per brand (urutan sesuai kemunculan di spreadsheet).
 * Nomor urut berlanjut sepanjang kategori, bukan diulang di tiap brand. */
export function groupByBrand(items: Product[]) {
  const order: string[] = [];
  const map = new Map<string, Product[]>();
  for (const p of items) {
    const brand = (p.brand || "").trim() || "Lainnya";
    if (!map.has(brand)) {
      map.set(brand, []);
      order.push(brand);
    }
    map.get(brand)!.push(p);
  }
  let no = 0;
  return order.map((brand) => ({
    brand,
    items: map.get(brand)!.map((p) => ({ p, no: ++no })),
  }));
}
