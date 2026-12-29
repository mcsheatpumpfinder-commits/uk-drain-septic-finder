import Link from "next/link";
import { FEATURED_FOUNDING_OFFER } from "@/lib/featured-offer";

export function FeaturedSpotPrompt({ town }: { town: string }) {
  const place = town.trim() || "your town";

  return (
    <p className="mt-5">
      <Link
        href={`/featured-placement?town=${encodeURIComponent(place)}`}
        className="inline-flex rounded-2xl border border-gold-line bg-gold-soft px-4 py-3 text-sm font-semibold leading-6 text-ink hover:border-gold"
      >
        Are you a local drain or septic specialist? Featured spots in {place} show a direct phone
        number, website link and a top placement. {FEATURED_FOUNDING_OFFER} Request one by enquiry →
      </Link>
    </p>
  );
}
