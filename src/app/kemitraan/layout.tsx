import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Kemitraan",
  description:
    "Jadi mitra distributor pakan kucing & anjing: harga grosir khusus mitra, gratis ongkir, pengiriman rutin, dan sales khusus per wilayah.",
  alternates: { canonical: "/kemitraan" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
