import type { Metadata } from "next";
import { fetchProducts, type Product } from "@/lib/fetchProducts";
import ProdukClient from "./ProdukClient";

export const metadata: Metadata = {
  title: "Produk & Price List",
  description:
    "Daftar lengkap pakan kucing & anjing, pasir, snack, dan perlengkapan hewan beserta harga normal. Unduh price list PDF atau hubungi admin untuk harga grosir.",
  alternates: { canonical: "/produk" },
};

// Harga selalu diambil terbaru dari Google Sheets (tanpa cache build).
export const dynamic = "force-dynamic";

export default async function ProdukPage() {
  let initialProducts: Product[] | null = null;
  try {
    initialProducts = await fetchProducts();
  } catch (err) {
    // Gagal di server → klien akan mencoba sendiri dan menampilkan tombol "Coba lagi" bila perlu.
    console.error("Gagal memuat produk di server:", err);
  }
  return <ProdukClient initialProducts={initialProducts} />;
}
