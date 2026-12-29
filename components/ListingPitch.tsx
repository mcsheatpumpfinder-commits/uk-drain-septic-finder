import { FEATURED_FOUNDING_OFFER } from "@/lib/featured-offer";
import type { Installer } from "@/lib/types";

const FEATURED_SPOTS_PER_TOWN = 2;

export function ListingPitch({
  installer,
  town,
  featuredInTown,
}: {
  installer: Installer;
  town: string;
  featuredInTown: number;
}) {
  const place = town.trim() || "your town";
  const spotsLeft = Math.max(0, FEATURED_SPOTS_PER_TOWN - featuredInTown);
  const placementUrl = `/featured-placement?company=${encodeURIComponent(installer.name)}&town=${encodeURIComponent(place)}`;

  return (
    <section className="mt-12 rounded-3xl border border-line bg-paper-2 px-5 py-6 sm:px-7 sm:py-8">
      <p className="text-sm font-bold tracking-wide text-gold uppercase">For the specialist</p>
      <h2 className="mt-2 font-serif text-3xl text-ink">Are you {installer.name}?</h2>
      <p className="mt-2 max-w-2xl text-sm leading-6 text-ink-soft">
        Homeowners see the free listing above. Featured placement puts {installer.name} first in {place},
        with a gold badge and a clickable phone number and website. {FEATURED_FOUNDING_OFFER} Request it
        by enquiry. There is no checkout on this site.
      </p>
      <p className="mt-4 inline-flex rounded-full border border-gold-line bg-gold-soft px-3 py-1 text-sm font-semibold text-gold">
        {spotsLeft} of {FEATURED_SPOTS_PER_TOWN} featured spots left in {place}
      </p>
      <div className="mt-5">
        <a
          href={placementUrl}
          className="inline-flex min-h-12 items-center justify-center rounded-full bg-moss px-5 text-sm font-semibold text-white hover:bg-moss-deep"
        >
          Request featured placement
        </a>
      </div>
    </section>
  );
}
