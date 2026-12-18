import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

const routes = ["", "/produk", "/area", "/kemitraan", "/kontak"];

export default function sitemap(): MetadataRoute.Sitemap {
  if (!SITE_URL) return [];
  return routes.map((path) => ({
    url: `${SITE_URL}${path}`,
    changeFrequency: path === "/produk" ? "daily" : "monthly",
    priority: path === "" ? 1 : path === "/produk" ? 0.9 : 0.6,
  }));
}
