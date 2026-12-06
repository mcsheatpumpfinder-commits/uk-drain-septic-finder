"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { locationQuoteHref, type QuotePrefill } from "@/lib/quotes";
import { matchPlaces, type SearchPlace, type SearchPostcode } from "@/lib/search";

export function PlaceSearch({
  places,
  postcodes,
  prefill,
  onQueryChange,
  initialTown = "",
}: {
  places: SearchPlace[];
  postcodes: SearchPostcode[];
  prefill: QuotePrefill;
  onQueryChange?: (update: { town?: string; postcode?: string }) => void;
  initialTown?: string;
}) {
  const [query, setQuery] = useState(initialTown);
  const [appliedTown, setAppliedTown] = useState(initialTown);
  if (initialTown !== appliedTown) {
    setAppliedTown(initialTown);
    if (initialTown && !query.trim()) setQuery(initialTown);
  }
  const hits = useMemo(
    () => matchPlaces(query, places, postcodes),
    [places, postcodes, query],
  );
  const typedPostcode = /\d/.test(query) ? query.trim().toUpperCase() : undefined;

  function updateQuery(value: string) {
    setQuery(value);
    const nextHits = matchPlaces(value, places, postcodes);
    const query = value.trim().toLowerCase();
    const exactTown = nextHits.find(
      (hit) => hit.kind === "town" && hit.name.toLowerCase() === query,
    );
    const postcode = /\d/.test(value)
      ? value.trim().toUpperCase()
      : nextHits.find((hit) => hit.hint)?.hint;
    onQueryChange?.({
      town: nextHits.length === 1 ? nextHits[0].name : exactTown?.name,
      postcode,
    });
  }

  return (
    <div>
      <label htmlFor="place-search" className="text-sm font-semibold text-ink">
        Find specialists by town or postcode
      </label>
      <input
        id="place-search"
        value={query}
        onChange={(event) => updateQuery(event.target.value)}
        placeholder="Town, city or postcode"
        enterKeyHint="search"
        className="mt-2 min-h-12 w-full rounded-2xl border border-line bg-white px-4 text-base text-ink outline-none placeholder:text-ink-soft/70 focus:border-moss focus:ring-2 focus:ring-moss/20"
      />
      {query.trim().length >= 2 ? (
        hits.length > 0 ? (
          <ul className="mt-3 flex flex-col gap-2">
            {hits.map((hit) => (
              <li key={hit.slug}>
                <Link
                  href={locationQuoteHref(hit.slug, {
                    ...prefill,
                    postcode: hit.hint || typedPostcode,
                  })}
                  className="flex min-h-11 items-center justify-between gap-3 rounded-2xl border border-line bg-white px-4 py-2 text-sm font-semibold text-moss-deep hover:border-moss"
                >
                  <span>
                    {hit.name}
                    <span className="mt-0.5 block text-xs font-medium text-ink-soft">
                      {hit.hint ? `Matches ${hit.hint}` : hit.kind === "region" ? "Area" : "Town"}
                      {" · "}
                      {hit.count === 1 ? "1 specialist" : `${hit.count} specialists`}
                    </span>
                  </span>
                  <span aria-hidden="true">View quotes</span>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-3 text-sm text-ink-soft">
            No town page matches that yet. You can still send a quote request and include the
            postcode.
          </p>
        )
      ) : (
        <p className="mt-2 text-sm text-ink-soft">
          Choose a town to open its specialist page and the free quote form.
        </p>
      )}
    </div>
  );
}
