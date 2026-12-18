#!/usr/bin/env node
/**
 * Membuat src/lib/media.generated.json dari isi folder public/logos/.
 *
 * Logo brand dipakai otomatis di tabel produk berdasarkan nama brand dari
 * spreadsheet: cukup upload file ke public/logos/ dengan nama sesuai brand,
 * tidak perlu mengubah kode.
 *
 * Dijalankan otomatis lewat `predev` / `prebuild`, atau manual:
 *   npm run media:sync
 */
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const logoDir = path.join(root, "public", "logos");
const outFile = path.join(root, "src", "lib", "media.generated.json");

const IMAGE_EXT = new Set([".png", ".jpg", ".jpeg", ".webp", ".avif"]);
const natural = (a, b) => a.localeCompare(b, "id", { numeric: true, sensitivity: "base" });

function imageFiles(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((file) => !file.startsWith(".") && IMAGE_EXT.has(path.extname(file).toLowerCase()))
    .sort(natural);
}

/* Kunci logo: "Me-O" & "meo.png" sama-sama menjadi "meo" */
function logoKey(value) {
  return value
    .normalize("NFKD")
    .replace(/[^a-zA-Z0-9]+/g, "")
    .toLowerCase();
}

const brandLogos = {};
for (const file of imageFiles(logoDir)) {
  const key = logoKey(path.basename(file, path.extname(file)));
  if (!key || brandLogos[key]) continue;
  brandLogos[key] = `/logos/${encodeURIComponent(file)}`;
}

const output = `${JSON.stringify({ brandLogos }, null, 2)}\n`;
const previous = fs.existsSync(outFile) ? fs.readFileSync(outFile, "utf8") : "";

if (previous !== output) {
  fs.writeFileSync(outFile, output);
  console.log(`[media] ${Object.keys(brandLogos).length} logo brand diperbarui.`);
} else {
  console.log(`[media] Tidak ada perubahan (${Object.keys(brandLogos).length} logo).`);
}
