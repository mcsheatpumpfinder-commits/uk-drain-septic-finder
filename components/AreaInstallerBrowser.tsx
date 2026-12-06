"use client";

import { useEffect, useMemo, useState } from "react";
import { resolveInstallerQuery } from "@/lib/nearby";
import { looksLikePostcode } from "@/lib/postcode-api";
import { toQuoteOptions, type QuotePrefill } from "@/lib/quotes";
import type { Installer } from "@/lib/types";
import { PagedInstallerGrid } from "./PagedInstallerGrid";
import { QuoteButton } from "./QuoteModal";
import { useLocatedPostcode } from "./useLocatedPostcode";

export type CountyOption = { name: string; slug: string };

export function AreaInstallerBrowser({
  installers,
  scope,
  counties,
  placeName,
}: {
  installers: Installer[];
  scope: Installer[];
  counties: CountyOption[];
  placeName: string;
}) {
  const [query, setQuery] = useState("");
  const [county, setCounty] = useState("");
  const located = useLocatedPostcode(query);

  useEffect(() => {
    const postcode = new URLSearchParams(window.location.search).get("postcode")?.trim() ?? "";
    if (!looksLikePostcode(postcode)) return;
    const handle = window.setTimeout(() => setQuery(postcode), 0);
    return () => window.clearTimeout(handle);
  }, []);
  const resolved = useMemo(
    () =>
      resolveInstallerQuery({
        universe: installers,
        scope,
        query,
        countySlug: county,
        emergencyOnly: false,
        licensedOnly: false,
        services: [],
        located: located.place,
        lookupStatus: located.status,
      }),
    [county, installers, located.place, located.status, query, scope],
  );
  const quoteInstallers = useMemo(() => toQuoteOptions(resolved.installers), [resolved.installers]);
  const prefill: QuotePrefill = {
    town: resolved.town || placeName,
    postcode: resolved.postcode,
  };
  const countyName = counties.find((item) => item.slug === county)?.name;

  return (
    <div className="mt-6">
      <form
        role="search"
        onSubmit={(event) => event.preventDefault()}
        className="rounded-3xl border border-line bg-paper-2 p-3 sm:p-4"
      >
        <label htmlFor="area-search" className="px-1 text-sm font-semibold text-ink">
          Search by town, company or postcode
        </label>
        <div className="mt-2 grid gap-2 sm:grid-cols-[minmax(0,1fr)_16rem]">
          <input
            id="area-search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Town, city, postcode or company"
            enterKeyHint="search"
            className="min-h-12 w-full rounded-2xl border border-line bg-white px-4 text-base text-ink outline-none placeholder:text-ink-soft/70 focus:border-moss focus:ring-2 focus:ring-moss/20"
          />
          <CountySelect counties={counties} value={county} onChange={setCounty} />
        </div>
      </form>
      <div className="mt-4 flex flex-wrap items-end justify-between gap-3">
        <p aria-live="polite" className="text-sm font-semibold text-ink">
          {resolved.note ||
            (resolved.installers.length === 1
              ? "1 specialist"
              : `${resolved.installers.length} specialists`)}
          {countyName && !resolved.widened ? ` in ${countyName}` : ""}
        </p>
        <QuoteButton
          prefill={prefill}
          installers={quoteInstallers}
          className="inline-flex min-h-11 items-center justify-center rounded-full bg-copper px-4 text-sm font-semibold text-white hover:bg-copper-deep"
        >
          Get 3 Free Local Quotes
        </QuoteButton>
      </div>
      {resolved.widened ? (
        <p className="mt-2 text-sm text-ink-soft">
          That region had no match for this postcode, so the nearest specialists are shown instead.
        </p>
      ) : null}
      {resolved.installers.length === 0 ? (
        <div className="mt-4 rounded-3xl border border-dashed border-line bg-paper-2 px-5 py-10 text-center">
          <p className="font-serif text-2xl text-ink">No specialists match that search.</p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setCounty("");
            }}
            className="mt-5 inline-flex min-h-11 items-center rounded-full bg-moss px-4 text-sm font-semibold text-white"
          >
            Clear search and filters
          </button>
        </div>
      ) : (
        <PagedInstallerGrid installers={resolved.installers} quoteInstallers={quoteInstallers} />
      )}
    </div>
  );
}

export function CountySelect({
  counties,
  value,
  onChange,
  id = "county-filter",
}: {
  counties: CountyOption[];
  value: string;
  onChange: (value: string) => void;
  id?: string;
}) {
  return (
    <label htmlFor={id} className="block text-sm font-semibold text-ink">
      <span className="sr-only">County / Region</span>
      <select
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="min-h-14 w-full rounded-2xl border border-stone-200 bg-white px-4 text-base font-normal text-ink outline-none focus:border-moss focus:ring-2 focus:ring-moss/20"
      >
        <option value="">All counties / regions</option>
        {counties.map((county) => (
          <option key={county.slug} value={county.slug}>
            {county.name}
          </option>
        ))}
      </select>
    </label>
  );
}
