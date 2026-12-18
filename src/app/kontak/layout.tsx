import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Kontak",
  description:
    "Hubungi sales kami lewat WhatsApp untuk pemesanan dan kerjasama. Lihat alamat kantor & gudang di Klaten, jam operasional, dan alur pemesanan.",
  alternates: { canonical: "/kontak" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
