import type { Metadata } from "next";
import { FeaturedPlacement } from "@/components/FeaturedPlacement";
import { getDirectory } from "@/lib/installers";

export const metadata: Metadata = {
  title: "Featured placement",
  description:
    "Request featured placement for a drain or septic listing. Standard listings stay free, and there is no checkout on this page.",
  alternates: { canonical: "/featured-placement" },
};

export default function FeaturedPlacementPage() {
  const listings = getDirectory().installers.map((installer) => ({
    slug: installer.slug,
    name: installer.name,
  }));

  return <FeaturedPlacement listings={listings} />;
}
