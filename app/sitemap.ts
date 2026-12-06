import type { MetadataRoute } from "next";
import { AREA_INDEX_MINIMUM, areaHref } from "@/lib/area-seo";
import { getDirectory } from "@/lib/installers";
import { siteUrl } from "@/lib/site";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const { installers, areas } = getDirectory();
  const lastModified = new Date();

  const pages: MetadataRoute.Sitemap = [
    {
      url: siteUrl,
      lastModified,
      changeFrequency: "daily",
      priority: 1,
    },
    {
      url: `${siteUrl}/areas`,
      lastModified,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${siteUrl}/binding-rules`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: `${siteUrl}/services`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: `${siteUrl}/featured-placement`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.4,
    },
    {
      url: `${siteUrl}/upgrade`,
      lastModified,
      changeFrequency: "yearly",
      priority: 0.2,
    },
  ];

  // Company profiles are served at /installer/[slug]. There is no /company/[slug] route.
  for (const installer of installers) {
    pages.push({
      url: `${siteUrl}/installer/${installer.slug}`,
      lastModified,
      changeFrequency: "weekly",
      priority: installer.featured ? 0.7 : 0.6,
    });
  }

  for (const area of areas) {
    if (area.count < AREA_INDEX_MINIMUM) continue;
    pages.push({
      url: `${siteUrl}${areaHref(area.slug)}`,
      lastModified,
      changeFrequency: "weekly",
      priority: area.kind === "region" ? 0.85 : 0.8,
    });
  }

  return pages;
}
