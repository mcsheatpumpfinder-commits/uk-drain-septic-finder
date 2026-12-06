import type { Metadata } from "next";
import { UpgradeRedirect } from "@/components/UpgradeRedirect";

export const metadata: Metadata = {
  title: "Featured placement",
  description: "Featured placement has moved.",
  alternates: { canonical: "/featured-placement" },
  robots: { index: false, follow: true },
};

export default function UpgradePage() {
  return (
    <>
      <meta httpEquiv="refresh" content="0; url=/featured-placement" />
      <UpgradeRedirect />
    </>
  );
}
