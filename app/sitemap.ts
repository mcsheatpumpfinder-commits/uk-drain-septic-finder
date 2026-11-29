import type { MetadataRoute } from "next";
import { getDirectory } from "@/lib/companies";
import { siteUrl } from "@/lib/site";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const { companies, areas } = getDirectory();
  const lastModified = new Date();

  const pages: MetadataRoute.Sitemap = [
    {
      url: siteUrl,
      lastModified,
      changeFrequency: "daily",
      priority: 1,
    },
    {
      url: `${siteUrl}/upgrade`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.4,
    },
  ];

  for (const area of areas) {
    pages.push({
      url: `${siteUrl}/location/${area.slug}`,
      lastModified,
      changeFrequency: "weekly",
      priority: 0.8,
    });
  }

  for (const company of companies) {
    pages.push({
      url: `${siteUrl}/company/${company.slug}`,
      lastModified,
      changeFrequency: "weekly",
      priority: company.featured ? 0.7 : 0.6,
    });
  }

  return pages;
}
