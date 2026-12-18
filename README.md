This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Pengaturan penting

- **Alamat website** (`https://www.pmdklaten.com`) ada di `src/lib/site.ts`; dipakai
  untuk preview link WhatsApp/Facebook, sitemap, robots, dan data terstruktur
  Google. Bisa ditimpa lewat env `NEXT_PUBLIC_SITE_URL` bila domain berubah.
- **Data kontak** (nomor sales, email, alamat, jam operasional, koordinat peta)
  ada di satu tempat: `src/lib/contacts.ts`. Ubah di sana, semua halaman, footer,
  PDF price list, dan peta ikut berubah.
- **Harga produk** diambil dari Google Sheets (`src/lib/fetchProducts.ts`) di
  server setiap halaman dibuka; bila gagal, browser mencoba sendiri dan
  menampilkan tombol "Coba lagi".
- **Security headers & CSP** ada di `next.config.ts`. Bila menambah sumber luar
  (embed, analytics, font, gambar dari domain lain), tambahkan domainnya di CSP.
- **Gambar**: simpan dalam ukuran secukupnya (logo brand ≤ 320 px, latar/hero
  berformat WebP). Gambar besar membuat halaman lambat di HP.

## Menambah logo brand (tanpa ubah kode)

Logo brand dibaca otomatis dari folder `public/logos/` saat
`npm run dev` / `npm run build`. Upload file, lalu build/deploy ulang.

Nama file harus sama dengan nama brand di spreadsheet tanpa spasi/simbol, mis.
`royal-canin.png` untuk brand "Royal Canin", `meo.png` untuk "Me-O",
`kitchenflavour.png` (atau `kitchen-flavour.png`) untuk "Kitchen Flavour".
Logo langsung muncul di tabel produk. Untuk brand yang nama filenya berbeda,
tambahkan alias di `src/lib/brandLogos.ts`.

Setelah menambah/menghapus file, jalankan `npm run media:sync` bila server dev
sedang berjalan. Perintah `dev` dan `build` sudah menjalankannya otomatis.

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
