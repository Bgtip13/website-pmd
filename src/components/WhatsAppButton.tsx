"use client";
import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { SALES, waLink } from "@/lib/contacts";

const contacts = [
  { area: "Solo & Sekitarnya", name: SALES.adelia.name, phone: SALES.adelia.phone },
  { area: "DIY & Sekitarnya", name: SALES.april.name, phone: SALES.april.phone },
  { area: "Semarang & Sekitarnya", name: SALES.fitri.name, phone: SALES.fitri.phone },
];

const WA_PATH =
  "M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z";

export default function WhatsAppButton() {
  const [open, setOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  // Tutup dengan Escape atau klik di luar
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const onPointer = (e: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, [open]);

  // Di HP: sembunyikan saat scroll ke bawah (agar tidak menutupi harga di daftar produk),
  // muncul lagi saat scroll ke atas.
  useEffect(() => {
    let lastY = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      if (Math.abs(y - lastY) < 8) return;
      setHidden(y > lastY && y > 120);
      lastY = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const collapsed = hidden && !open;

  return (
    <div
      ref={rootRef}
      className={`fixed bottom-5 right-5 z-50 transition-all duration-300 max-md:data-[hidden=true]:pointer-events-none max-md:data-[hidden=true]:translate-y-24 max-md:data-[hidden=true]:opacity-0`}
      data-hidden={collapsed}
      style={{ marginBottom: "env(safe-area-inset-bottom)" }}
    >
      {open && (
        <div
          id="wa-menu"
          role="dialog"
          aria-label="Pilih sales WhatsApp"
          className="mb-3 w-72 max-w-[calc(100vw-2.5rem)] overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-2xl"
        >
          <div className="bg-emerald-700 px-4 py-3 text-white">
            <p className="text-sm font-bold">Hubungi Sales Kami</p>
            <p className="text-xs text-emerald-200">Pilih wilayah Anda</p>
          </div>
          <div className="space-y-1 p-2">
            {contacts.map((c) => (
              <a
                key={c.phone}
                href={waLink(c.phone, `Halo Kak ${c.name}, saya mau tanya produk pakan kucing`)}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 rounded-xl px-3 py-2.5 transition hover:bg-emerald-50"
              >
                <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full bg-emerald-100">
                  <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5 text-emerald-600" aria-hidden="true">
                    <path d={WA_PATH} />
                  </svg>
                </div>
                <p className="min-w-0 truncate text-sm font-semibold text-gray-800">
                  {c.name} — {c.area}
                </p>
              </a>
            ))}
          </div>
        </div>
      )}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={open ? "Tutup menu WhatsApp" : "Hubungi sales lewat WhatsApp"}
        aria-expanded={open}
        aria-controls="wa-menu"
        className="ml-auto flex h-14 w-14 items-center justify-center rounded-full bg-green-500 text-white shadow-lg transition hover:scale-110 hover:bg-green-600"
      >
        {open ? (
          <X className="h-6 w-6" aria-hidden="true" />
        ) : (
          <svg viewBox="0 0 24 24" fill="currentColor" className="h-7 w-7" aria-hidden="true">
            <path d={WA_PATH} />
          </svg>
        )}
      </button>
    </div>
  );
}
