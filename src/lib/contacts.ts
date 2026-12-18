/**
 * Sumber tunggal data kontak & perusahaan.
 * Ubah nomor / alamat / koordinat di sini — semua halaman, footer, PDF price
 * list, peta, dan metadata SEO ikut berubah.
 */

export const COMPANY = {
  name: "CV Prima Mandiri Distribusi",
  tagline: "Supplier Pakan Hewan Kesayangan Lengkap & Cepat",
  email: "primamandiridistribusi01@gmail.com",
  address:
    "Jl. Griya Prima Timur utara No.521, Dedesan, Belang Wetan, Kec. Klaten Utara, Kab. Klaten, Jawa Tengah 57466",
  addressShort: "Jl. Griya Prima Timur Utara No.521, Klaten Utara, Klaten, Jawa Tengah 57466",
  hours: "Senin - Sabtu, 08.00 - 16.00 WIB",
  /** [lat, lng] kantor & gudang */
  coordinates: [-7.680516001334673, 110.62500960482247] as [number, number],
} as const;

export const SUPERVISOR = { name: "Supervisor Sales", phone: "628212256908" } as const;

export const SALES = {
  adelia: { name: "Adelia", phone: "6282342931570", schedule: "Senin & Kamis" },
  april: { name: "April", phone: "6282323352405", schedule: "Selasa & Jumat" },
  fitri: { name: "Fitri", phone: "6282323209960", schedule: "Rabu & Sabtu" },
} as const;

/** Tautan WhatsApp; `text` (opsional) otomatis di-encode. */
export function waLink(phone: string, text?: string): string {
  return `https://wa.me/${phone}${text ? `?text=${encodeURIComponent(text)}` : ""}`;
}

/** 6282… → 082… */
export function formatPhoneLocal(phone: string): string {
  return phone.startsWith("62") ? `0${phone.slice(2)}` : phone;
}

/** 628212256908 → 0821-2256-908 */
export function formatPhoneDashed(phone: string): string {
  const local = formatPhoneLocal(phone);
  return `${local.slice(0, 4)}-${local.slice(4, 8)}-${local.slice(8)}`;
}

export function googleMapsUrl(): string {
  const [lat, lng] = COMPANY.coordinates;
  return `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;
}
