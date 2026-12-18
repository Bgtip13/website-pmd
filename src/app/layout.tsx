import type { Metadata, Viewport } from "next";
import { Fredoka, Nunito } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import WhatsAppButton from "@/components/WhatsAppButton";
import MotionProvider from "@/components/motion/MotionProvider";
import { COMPANY, SUPERVISOR } from "@/lib/contacts";
import { SITE_URL } from "@/lib/site";

const nunito = Nunito({ subsets: ["latin"], variable: "--font-nunito", display: "swap" });
const fredoka = Fredoka({ subsets: ["latin"], variable: "--font-fredoka", display: "swap" });

const description =
  "Supplier pakan kucing & anjing lengkap dan cepat untuk Solo Raya, DIY, dan Semarang. Gratis ongkir tanpa minimum order, harga grosir, sales khusus per wilayah.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL || "http://localhost:3000"),
  title: {
    default: `${COMPANY.name} — Supplier Pakan Hewan Kesayangan`,
    template: `%s | ${COMPANY.name}`,
  },
  description,
  applicationName: COMPANY.name,
  icons: { icon: "/logo.png", apple: "/logo.png" },
  openGraph: {
    type: "website",
    locale: "id_ID",
    siteName: COMPANY.name,
    title: `${COMPANY.name} — Supplier Pakan Hewan Kesayangan`,
    description,
    images: [{ url: "/og.png", width: 1200, height: 630, alt: COMPANY.name }],
  },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#047857",
};

/** Data terstruktur agar Google memahami bisnis lokal ini (hasil pencarian & Maps). */
const jsonLd = {
  "@context": "https://schema.org",
  "@type": "LocalBusiness",
  name: COMPANY.name,
  description,
  ...(SITE_URL ? { url: SITE_URL, logo: `${SITE_URL}/logo.png`, image: `${SITE_URL}/og.png` } : {}),
  telephone: `+${SUPERVISOR.phone}`,
  email: COMPANY.email,
  address: {
    "@type": "PostalAddress",
    streetAddress: "Jl. Griya Prima Timur Utara No.521, Dedesan, Belang Wetan",
    addressLocality: "Klaten Utara",
    addressRegion: "Jawa Tengah",
    postalCode: "57466",
    addressCountry: "ID",
  },
  geo: {
    "@type": "GeoCoordinates",
    latitude: COMPANY.coordinates[0],
    longitude: COMPANY.coordinates[1],
  },
  openingHoursSpecification: {
    "@type": "OpeningHoursSpecification",
    dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
    opens: "08:00",
    closes: "16:00",
  },
  areaServed: ["Solo Raya", "Daerah Istimewa Yogyakarta", "Semarang"],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id" className={`${nunito.variable} ${fredoka.variable}`}>
      <body>
        <script
          type="application/ld+json"
          // Konstanta statis; "<" di-escape agar tidak bisa menutup tag <script>.
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
        />
        <MotionProvider>
          <Navbar />
          {children}
          <Footer />
          <WhatsAppButton />
        </MotionProvider>
      </body>
    </html>
  );
}
