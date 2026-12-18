/**
 * Alamat publik website (tanpa garis miring di akhir), mis. https://www.contoh.com
 * Bawaan: https://www.pmdklaten.com. Bisa ditimpa lewat env NEXT_PUBLIC_SITE_URL (lihat .env.example). Dipakai untuk
 * canonical, preview WhatsApp/Facebook (Open Graph), sitemap, dan robots.
 */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.pmdklaten.com").replace(/\/+$/, "");
