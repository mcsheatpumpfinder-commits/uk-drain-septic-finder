import type { Metadata } from "next";
import { FeaturedPlacement } from "@/components/FeaturedPlacement";
import { getDirectory } from "@/lib/installers";

export const metadata: Metadata = {
  title: "Featured placement",
  description:
    "Request featured placement for a drain or septic listing. £49 upfront covers your first 3 months of featured placement, then £49/month, cancel anytime. Standard listings stay free, and there is no checkout on this page.",
  alternates: { canonical: "/featured-placement" },
};

export default function FeaturedPlacementPage() {
  const listings = getDirectory().installers.map((installer) => ({
    slug: installer.slug,
    name: installer.name,
  }));

  return <FeaturedPlacement listings={listings} />;
}
