"use client";
import { useEffect } from "react";
import { m } from "motion/react";
import { ease } from "@/lib/motion";

// false di server & saat muat pertama → HTML langsung terlihat (tanpa menunggu JavaScript).
// Menjadi true setelah halaman pertama tampil → perpindahan antar-halaman berikutnya beranimasi.
let hasNavigated = false;

/** template.tsx di-mount ulang setiap pindah halaman → transisi masuk antar-route. */
export default function Template({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    hasNavigated = true;
  }, []);

  return (
    <m.div
      initial={hasNavigated ? { opacity: 0, y: 12 } : false}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease }}
    >
      {children}
    </m.div>
  );
}
