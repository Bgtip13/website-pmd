"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import { m } from "motion/react";
import { Search, Package, Download, RefreshCw, WifiOff } from "lucide-react";
import BrandAvatar from "@/components/BrandAvatar";
import FlavorChips from "@/components/FlavorChips";
import { TabSwitcher, TabPanel, useTabs } from "@/components/ui/TabSwitcher";
import { TableSkeleton } from "@/components/ui/Skeleton";
import WaveDivider from "@/components/motion/WaveDivider";
import { Reveal } from "@/components/motion/Reveal";
import { ease } from "@/lib/motion";
import { groupByBrand, sortCategories } from "@/lib/categories";
import { SUPERVISOR, waLink } from "@/lib/contacts";
import { fetchProducts, formatRupiah, Product } from "@/lib/fetchProducts";

export default function ProdukClient({ initialProducts }: { initialProducts: Product[] | null }) {
  const [products, setProducts] = useState<Product[]>(initialProducts ?? []);
  const [loading, setLoading] = useState(initialProducts === null);
  const [error, setError] = useState(false);
  const [search, setSearch] = useState("");
  const [selectedBrand, setSelectedBrand] = useState("Semua");
  const [isExporting, setIsExporting] = useState(false);

  // Data utama datang dari server. Bila server gagal mengambilnya (initialProducts = null),
  // coba dari browser; bila inipun gagal, tampilkan pesan + tombol coba lagi.
  const load = useCallback(() => {
    fetchProducts()
      .then(setProducts)
      .catch((err) => {
        console.error("Gagal memuat produk:", err);
        setError(true);
      })
      .finally(() => setLoading(false));
  }, []);

  const retry = () => {
    setLoading(true);
    setError(false);
    load();
  };

  useEffect(() => {
    if (initialProducts === null) load();
  }, [initialProducts, load]);

  const categories = useMemo(() => {
    const cats = products.map((p) => p.cat).filter((c) => c !== "");
    return ["Semua", ...sortCategories([...new Set(cats)])];
  }, [products]);

  const categoryTabs = useMemo(
    () => categories.map((c) => ({ id: c, label: c === "Semua" ? "Semua" : c })),
    [categories]
  );
  const { value: selectedCategory, direction, setValue: setSelectedCategory } = useTabs(categories, "Semua");

  const brands = useMemo(() => {
    const brs = products.map((p) => p.brand).filter((b) => b !== "");
    return ["Semua", ...[...new Set(brs)].sort()];
  }, [products]);

  const filteredProducts = useMemo(() => {
    let result = products;

    if (selectedCategory !== "Semua") {
      result = result.filter(
        (p) => p.cat.toLowerCase().trim() === selectedCategory.toLowerCase().trim()
      );
    }

    if (selectedBrand !== "Semua") {
      result = result.filter(
        (p) => p.brand.toLowerCase().trim() === selectedBrand.toLowerCase().trim()
      );
    }

    if (search) {
      const q = search.toLowerCase();
      result = result.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q) ||
          p.variant.toLowerCase().includes(q) ||
          p.cat.toLowerCase().includes(q)
      );
    }

    return result;
  }, [products, selectedCategory, selectedBrand, search]);

  const groupedProducts = useMemo(() => {
    const grouped: Record<string, Product[]> = {};
    filteredProducts.forEach((p) => {
      if (!grouped[p.cat]) grouped[p.cat] = [];
      grouped[p.cat].push(p);
    });
    const allCats = Object.keys(grouped);
    const sorted = sortCategories(allCats);
    return sorted.map((cat) => ({ cat, items: grouped[cat] }));
  }, [filteredProducts]);

  async function handleExport() {
    setIsExporting(true);
    try {
      const { generatePDF } = await import("@/lib/productPdf");
      await generatePDF(filteredProducts);
    } catch (err) {
      console.error("Gagal membuat PDF:", err);
      alert("Gagal membuat PDF. Coba lagi atau hubungi developer.");
    } finally {
      setIsExporting(false);
    }
  }

  return (
    <div className="min-h-screen bg-cream">
      {/* ─── Header Section ─── */}
      <section className="relative overflow-hidden bg-emerald-700">
        <div
          className="absolute inset-0 opacity-15"
          style={{
            backgroundImage: "url('/cat-pattern.webp')",
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
        />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 py-10 md:py-12">
          <h1 style={{ "--y": "24px", "--b": "8px", "--t": "0.7s" } as React.CSSProperties} className="hero-in text-3xl md:text-4xl font-semibold text-white mb-3">
            Produk & Price List
          </h1>
          <p style={{ "--y": "16px", "--t": "0.7s", "--d": "0.15s" } as React.CSSProperties} className="hero-in text-emerald-100 text-lg max-w-2xl">
            Daftar lengkap produk pakan kucing &amp; anjing yang tersedia. Harga grosir
            tercantum — untuk harga grosir skala besar, hubungi admin kami.
          </p>
        </div>
      </section>
      <WaveDivider from="bg-emerald-700" to="text-cream" />

      {/* ─── Main Content — Side by Side ─── */}
      <section className="mx-auto max-w-5xl px-4 pb-28 pt-8 sm:px-6 md:pb-16">
        <div>
          {/* Catatan harga */}
          <Reveal className="mb-6 rounded-3xl border border-gray-100 bg-white p-5 shadow-sm">
            <h3 className="mb-3 flex items-center gap-2 font-bold text-gray-800">
              <Package size={18} className="text-emerald-600" />
              Informasi Produk
            </h3>
            <ul className="grid gap-2 text-sm text-gray-600 sm:grid-cols-3">
              {[
                "Harga yang tercantum adalah harga grosir",
                "Untuk penawaran grosir skala besar, silakan hubungi admin secara langsung",
                "Stok dan harga dapat berubah sewaktu-waktu",
              ].map((t) => (
                <li key={t} className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500" />
                  {t}
                </li>
              ))}
            </ul>
          </Reveal>

          {/* ─── KANAN — Filter + Product List ─── */}
          <div>
            {/* Tab kategori */}
            {!loading && (
              <TabSwitcher
                tabs={categoryTabs}
                value={selectedCategory}
                onChange={setSelectedCategory}
                layoutId="product-category-pill"
                className="mb-4"
              />
            )}

            {/* Filter Bar */}
            <div className="bg-white rounded-3xl p-4 shadow-sm border border-gray-100 mb-6 flex flex-col sm:flex-row sm:flex-wrap gap-3 items-stretch sm:items-center">
              <div className="flex items-center gap-2 bg-gray-100 rounded-xl px-4 py-2.5 flex-1 min-w-[180px] transition-shadow focus-within:ring-2 focus-within:ring-emerald-400 focus-within:bg-white">
                <Search size={18} className="text-gray-400" />
                <input
                  type="text"
                  placeholder="Cari produk, brand, varian..."
                  aria-label="Cari produk, brand, atau varian"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="bg-transparent outline-none text-sm w-full"
                />
              </div>

              <select
                value={selectedBrand}
                aria-label="Filter brand"
                onChange={(e) => setSelectedBrand(e.target.value)}
                className="bg-gray-100 rounded-xl px-4 py-2.5 text-sm outline-none cursor-pointer"
              >
                {[...new Set(brands)].map((b, i) => (
                  <option key={`brand-${i}`} value={b}>
                    {b === "Semua" ? "Semua Brand" : b}
                  </option>
                ))}
              </select>

              <m.button
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleExport}
                disabled={isExporting}
                className="bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-2.5 rounded-xl text-sm font-medium transition inline-flex items-center gap-2 whitespace-nowrap disabled:opacity-60 disabled:cursor-not-allowed"
              >
                <Download size={16} />
                {isExporting ? "Menyiapkan..." : "Unduh PDF"}
              </m.button>
            </div>

            {/* Count */}
            {loading ? (
              <TableSkeleton rows={8} />
            ) : error ? (
              <div role="alert" className="rounded-3xl bg-white py-14 text-center shadow-sm">
                <WifiOff size={44} className="mx-auto mb-4 text-gray-300" />
                <p className="text-lg font-semibold text-gray-700">Daftar produk belum bisa dimuat</p>
                <p className="mx-auto mt-1 max-w-sm text-sm text-gray-500">
                  Periksa koneksi internet Anda lalu coba lagi. Bila masih gagal, hubungi admin kami lewat WhatsApp.
                </p>
                <div className="mt-5 flex flex-col items-center justify-center gap-3 sm:flex-row">
                  <button
                    type="button"
                    onClick={retry}
                    className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-emerald-700"
                  >
                    <RefreshCw size={16} /> Coba lagi
                  </button>
                  <a
                    href={waLink(SUPERVISOR.phone, "Halo, saya mau tanya harga produk")}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl border border-emerald-200 px-5 py-2.5 text-sm font-medium text-emerald-700 transition hover:bg-emerald-50"
                  >
                    Chat admin
                  </a>
                </div>
              </div>
            ) : (
            <>
            <p className="text-sm text-gray-500 mb-4">
              Menampilkan {filteredProducts.length} dari {products.length}{" "}
              produk
            </p>
            <TabPanel id={`${selectedCategory}|${selectedBrand}`} direction={direction}>

            {/* Product List by Category */}
            {groupedProducts.length === 0 ? (
              <div className="text-center py-16 bg-white rounded-3xl shadow-sm">
                <Package size={48} className="text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500 text-lg">
                  Tidak ada produk ditemukan
                </p>
                <p className="text-gray-400 text-sm mt-1">
                  Coba ubah filter atau kata kunci pencarian
                </p>
              </div>
            ) : (
              groupedProducts.map(({ cat, items }) => (
                <div key={cat} className="mb-8">
                  <h3 className="text-lg font-bold text-gray-800 mb-3 flex items-center gap-2">
                    <span className="w-1 h-6 bg-emerald-500 rounded-full" />
                    {cat}
                    <span className="text-sm font-normal text-gray-400">
                      ({items.length} produk)
                    </span>
                  </h3>

                  <div
                    role="table"
                    aria-label={cat}
                    className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden"
                  >
                    {/* Judul kolom — disembunyikan di HP, tiap baris jadi kartu */}
                    <div
                      role="row"
                      className="hidden sm:grid grid-cols-[2.5rem_minmax(0,1fr)_7.5rem_8.5rem] items-center gap-x-3 bg-emerald-50 px-4 py-3 text-[11px] font-semibold uppercase tracking-wide text-emerald-800"
                    >
                      <div role="columnheader" className="text-center">No</div>
                      <div role="columnheader">Produk</div>
                      <div role="columnheader">Ukuran</div>
                      <div role="columnheader" className="text-right">Harga</div>
                    </div>

                    {groupByBrand(items).map(({ brand, items: brandItems }) => (
                      <div role="rowgroup" key={`${cat}-${brand}`}>
                        {/* Brand tampil sekali sebagai judul grup */}
                        <div
                          role="row"
                          className="flex items-center gap-2.5 border-t border-gray-100 bg-emerald-50/60 px-3 sm:px-4 py-2"
                        >
                          <BrandAvatar brand={brand} />
                          <span role="rowheader" className="font-semibold text-gray-800">
                            {brand}
                          </span>
                          <span className="text-xs text-gray-400">
                            {brandItems.length} produk
                          </span>
                        </div>

                        {brandItems.map(({ p, no }, i) => (
                          <m.div
                            role="row"
                            key={`${cat}-${brand}-${no}`}
                            initial={i < 12 ? { opacity: 0, y: 10 } : false}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.35, ease, delay: Math.min(i, 12) * 0.025 }}
                            className="grid grid-cols-[minmax(0,1fr)_auto] sm:grid-cols-[2.5rem_minmax(0,1fr)_7.5rem_8.5rem] items-center gap-x-3 border-t border-gray-100 px-3 sm:px-4 py-2.5 transition-colors hover:bg-emerald-50/60"
                          >
                            <div
                              role="cell"
                              className="hidden sm:block text-center text-xs text-gray-400 tabular-nums"
                            >
                              {no}
                            </div>

                            <div role="cell" className="min-w-0">
                              <p className="break-words font-medium text-gray-800">
                                {p.name}
                              </p>
                              <FlavorChips flavors={p.flavors} />
                            </div>

                            {/* Ukuran + isi per dus. Di HP pindah ke baris kedua. */}
                            <div
                              role="cell"
                              className="col-start-1 row-start-2 mt-1.5 flex flex-wrap items-center gap-1.5 sm:col-auto sm:row-auto sm:mt-0 sm:flex-col sm:items-start sm:gap-1"
                            >
                              <span className="inline-flex rounded-md bg-emerald-100 px-2 py-0.5 text-xs font-bold text-emerald-800">
                                {p.size || "-"}
                              </span>
                              {p.pack && (
                                <span className="inline-flex rounded-md border border-amber-200 bg-amber-50 px-1.5 py-0.5 text-[11px] font-medium text-amber-700">
                                  {p.pack}
                                </span>
                              )}
                            </div>

                            <div
                              role="cell"
                              className={`col-start-2 row-start-1 text-right font-semibold text-emerald-700 sm:col-auto sm:row-auto ${
                                p.price > 0
                                  ? "whitespace-nowrap tabular-nums text-[13px]"
                                  : ""
                              }`}
                            >
                              {p.price > 0 ? (
                                formatRupiah(p.price)
                              ) : (
                                <span className="text-xs font-medium text-amber-600">
                                  Hubungi Admin
                                </span>
                              )}
                            </div>
                          </m.div>
                        ))}
                      </div>
                    ))}
                  </div>
                </div>
              ))
            )}
            </TabPanel>
            </>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
