import type { MetadataRoute } from "next";
import { fetchLaptops } from "@/lib/api";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://tecnoalbertlabranza.vercel.app").replace(/\/+$/, "");

  let laptopUrls: MetadataRoute.Sitemap = [];
  try {
    const { items } = await fetchLaptops();
    laptopUrls = items.map((item) => ({
      url: `${siteUrl}/laptops/${item.slug}`,
      lastModified: item.updated_at ? new Date(item.updated_at) : new Date(),
      changeFrequency: "daily",
      priority: item.status === "disponible" ? 0.9 : 0.4,
    }));
  } catch {
    laptopUrls = [];
  }

  return [
    {
      url: siteUrl,
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 1,
    },
    ...laptopUrls,
  ];
}
