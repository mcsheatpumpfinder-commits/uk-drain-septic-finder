import type { Metadata } from "next";
import { AreaIndex } from "@/components/HomeSections";
import { getDirectory } from "@/lib/installers";

export const metadata: Metadata = {
  title: { absolute: "Drain & Septic Specialists by Area | 24/7 Emergency Callout" },
  description:
    "Browse drain, septic and sewage treatment specialists by region and town. Compare 24/7 emergency callout, CCTV surveys and EA, SEPA or NRW licences, then request a free quote.",
  alternates: { canonical: "/areas" },
  robots: { index: true, follow: true },
};

export default function AreasPage() {
  const directory = getDirectory();

  return (
    <div className="hero-wash">
      <div className="mx-auto w-full max-w-6xl px-4 pt-10 sm:px-6 sm:pt-14">
        <p className="text-sm font-semibold tracking-[0.16em] text-moss uppercase">Areas</p>
        <h1 className="mt-3 max-w-4xl font-serif text-4xl leading-tight text-ink sm:text-5xl">
          Drain and septic specialists by area
        </h1>
        <p className="mt-4 max-w-2xl text-lg leading-8 text-ink-soft">
          Compare specialists by region and town. Open an area to see the live counts for 24/7 emergency
          callout and EA, SEPA or NRW licences, then request a free quote.
        </p>
      </div>
      <AreaIndex groups={directory.groups} otherAreas={directory.otherAreas} heading={null} intro={null} />
    </div>
  );
}
