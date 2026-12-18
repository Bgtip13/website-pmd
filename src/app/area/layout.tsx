import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Area Layanan",
  description:
    "Jadwal pengiriman dan cakupan area layanan kami di Solo Raya, DIY & sekitarnya, serta Semarang & sekitarnya. Gratis ongkir tanpa minimum order.",
  alternates: { canonical: "/area" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
