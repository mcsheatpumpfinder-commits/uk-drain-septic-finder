"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { resolveInstallerQuery } from "@/lib/nearby";
import type { QuotePrefill } from "@/lib/quotes";
import { toQuoteOptions } from "@/lib/quotes";
import type { DirectoryStats, Installer, ServiceFilter } from "@/lib/types";
import { CountySelect, type CountyOption } from "./AreaInstallerBrowser";
import { HomeGuides, HowItWorks } from "./HomeSections";
import { PagedInstallerGrid } from "./PagedInstallerGrid";
import { QuoteButton } from "./QuoteModal";
import { useLocatedPostcode } from "./useLocatedPostcode";

const SERVICE_CHIPS: { id: ServiceFilter; label: string }[] = [
  { id: "unblocking", label: "Emergency Unblocking" },
  { id: "cctv", label: "CCTV Drain Surveys" },
  { id: "septic", label: "Septic Tank Emptying" },
  { id: "treatment", label: "Sewage Treatment Plants" },
];

export function DirectoryBrowser({
  installers,
  stats,
  counties,
}: {
  installers: Installer[];
  stats: DirectoryStats;
  counties: CountyOption[];
}) {
  const heroQuote = useRef<HTMLDivElement>(null);
  const [showMobileQuote, setShowMobileQuote] = useState(false);
  const [query, setQuery] = useState("");
  const [county, setCounty] = useState("");
  const [emergencyOnly, setEmergencyOnly] = useState(false);
  const [licensedOnly, setLicensedOnly] = useState(false);
  const [services, setServices] = useState<ServiceFilter[]>([]);
  const located = useLocatedPostcode(query);
  const resolved = useMemo(
    () =>
      resolveInstallerQuery({
        universe: installers,
        query,
        countySlug: county,
        emergencyOnly,
        licensedOnly,
        services,
        located: located.place,
        lookupStatus: located.status,
      }),
    [county, emergencyOnly, installers, licensedOnly, located.place, located.status, query, services],
  );
  const filtersActive =
    query.trim().length > 0 || county.length > 0 || emergencyOnly || licensedOnly || services.length > 0;
  const quoteInstallers = useMemo(() => toQuoteOptions(resolved.installers), [resolved.installers]);
  const quotePrefill = useMemo<QuotePrefill>(() => {
    if (resolved.postcode) return { postcode: resolved.postcode, town: resolved.town };
    return quotePrefillFromQuery(query);
  }, [query, resolved.postcode, resolved.town]);
  const countyName = counties.find((item) => item.slug === county)?.name;

  useEffect(() => {
    const node = heroQuote.current;
    if (!node) return;
    const observer = new IntersectionObserver(([entry]) => {
      const scrolledPast = entry.boundingClientRect.top < 0;
      setShowMobileQuote(!entry.isIntersecting && scrolledPast);
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const resultLabel =
    resolved.note ||
    (resolved.installers.length === 1 ? "1 specialist" : `${resolved.installers.length} specialists`);
  const resultDetail = `${!resolved.note && query.trim() ? ` matching “${query.trim()}”` : ""}${
    countyName && !resolved.widened ? ` in ${countyName}` : ""
  }`;

  function toggleService(service: ServiceFilter) {
    setServices((current) =>
      current.includes(service) ? current.filter((item) => item !== service) : [...current, service],
    );
  }

  function clearFilters() {
    setQuery("");
    setCounty("");
    setEmergencyOnly(false);
    setLicensedOnly(false);
    setServices([]);
  }

  return (
    <>
      <section className="hero-wash">
        <div className="mx-auto w-full max-w-6xl px-4 pt-8 pb-12 sm:px-6 sm:pt-16 sm:pb-16">
          <h1 className="max-w-4xl font-serif text-3xl leading-[1.15] text-ink sm:text-4xl lg:text-5xl">
            Find drain, septic and sewage treatment specialists — without the cold calls
          </h1>
          <div className="mt-5 h-1 w-16 rounded-full bg-copper" />
          <p className="mt-5 max-w-2xl text-base leading-7 text-ink-soft sm:text-lg sm:leading-8">
            Search {stats.total} UK specialists by town, city or postcode. Compare emergency unblocking,
            CCTV drain surveys, septic tank emptying and sewage treatment plants, then request a quote
            directly. Your details are never sold to call centres.
          </p>
          <ul className="mt-6 grid gap-3 sm:grid-cols-3">
            <Stat label="Specialists listed" value={stats.total} />
            <Stat label="24/7 emergency callout" value={stats.emergency} />
            <Stat label="EA / SEPA / NRW licensed" value={stats.licensed} />
          </ul>

          <form
            className="mt-8 rounded-3xl border border-stone-200 bg-white p-3 shadow-[0_16px_40px_-32px_rgba(20,36,28,0.45)] sm:p-4"
            role="search"
            onSubmit={(event) => event.preventDefault()}
          >
            <label htmlFor="directory-search" className="px-2 text-sm font-semibold text-ink">
              Search by postcode or town
            </label>
            <div className="mt-2 grid gap-2 sm:grid-cols-[minmax(0,1fr)_16rem]">
              <input
                id="directory-search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Postcode, town, city or company"
                enterKeyHint="search"
                className="min-h-14 w-full min-w-0 rounded-2xl border border-stone-200 bg-white px-4 text-base text-ink outline-none placeholder:text-ink-soft/70 focus:border-moss focus:ring-2 focus:ring-moss/20"
              />
              <CountySelect counties={counties} value={county} onChange={setCounty} id="directory-county" />
            </div>
            <ul className="mt-3 grid grid-cols-1 gap-2 md:grid-cols-3">
              {trustPoints.map((point) => (
                <li key={point.title} className="flex min-h-11 min-w-0 items-center gap-2.5 rounded-2xl border border-stone-200 bg-paper px-3 py-2.5">
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-moss-soft text-moss-deep">
                    {point.icon}
                  </span>
                  <span className="min-w-0 text-sm leading-5 font-semibold text-ink">{point.title}</span>
                </li>
              ))}
            </ul>
            <div ref={heroQuote} className="mt-3 flex flex-col gap-2 sm:flex-row">
              <QuoteButton
                prefill={quotePrefill}
                installers={quoteInstallers}
                className="inline-flex min-h-12 w-full items-center justify-center rounded-2xl bg-copper px-5 text-base font-semibold text-white hover:bg-copper-deep sm:w-auto"
              >
                Get 3 Free Local Quotes
              </QuoteButton>
              <button
                type="submit"
                className="inline-flex min-h-12 w-full items-center justify-center rounded-2xl bg-moss px-5 text-base font-semibold text-white hover:bg-moss-deep sm:w-auto"
              >
                Search
              </button>
            </div>
            <div className="mt-3 flex flex-wrap gap-2 px-1">
              {SERVICE_CHIPS.map((chip) => (
                <FilterToggle
                  key={chip.id}
                  pressed={services.includes(chip.id)}
                  onClick={() => toggleService(chip.id)}
                  label={chip.label}
                />
              ))}
            </div>
            <div className="mt-2 flex flex-col gap-2 px-1 sm:flex-row">
              <FilterToggle
                pressed={emergencyOnly}
                onClick={() => setEmergencyOnly((value) => !value)}
                label="24/7 Emergency Callout"
              />
              <FilterToggle
                pressed={licensedOnly}
                onClick={() => setLicensedOnly((value) => !value)}
                label="EA / SEPA / NRW Licensed"
              />
            </div>
          </form>
        </div>
      </section>

      <HowItWorks stats={stats} />
      <HomeGuides />

      <section id="installers" className="scroll-mt-24 border-t border-line bg-paper">
        <div className="mx-auto w-full max-w-6xl px-4 py-12 pb-28 sm:px-6 sm:py-16 sm:pb-16">
          <h2 className="font-serif text-3xl text-ink sm:text-4xl">
            Browse {stats.total} local specialists
          </h2>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-ink-soft">
            {stats.emergency} list 24/7 emergency callout. {stats.licensed} show an Environment Agency, SEPA
            or NRW carrier licence. Counts update from the live directory.
          </p>
          <div className="mt-4 flex flex-wrap items-end justify-between gap-3">
            <p aria-live="polite" className="text-sm font-semibold text-ink">
              {resultLabel}
              {resultDetail}
            </p>
            {resolved.installers.some((installer) => installer.featured) ? (
              <p className="text-sm text-gold">Featured specialists stay pinned at the top.</p>
            ) : null}
          </div>
          {resolved.widened ? (
            <p className="mt-2 text-sm text-ink-soft">
              That county or filter had no match for this postcode, so the nearest specialists are shown instead.
            </p>
          ) : null}

          {resolved.installers.length === 0 ? (
            <div className="mt-4 rounded-3xl border border-dashed border-line bg-paper-2 px-5 py-10 text-center">
              <p className="font-serif text-2xl text-ink">No specialists match that search.</p>
              <p className="mt-2 text-ink-soft">Try a nearby town, a postcode district, or clear the filters.</p>
              {filtersActive ? (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="mt-5 inline-flex min-h-11 items-center rounded-full bg-moss px-4 text-sm font-semibold text-white"
                >
                  Clear search and filters
                </button>
              ) : null}
            </div>
          ) : (
            <PagedInstallerGrid installers={resolved.installers} quoteInstallers={quoteInstallers} />
          )}
        </div>
        <div
          className={
            showMobileQuote
              ? "fixed inset-x-0 bottom-0 z-40 border-t border-stone-200 bg-paper/95 p-3 shadow-[0_-12px_30px_-24px_rgba(20,36,28,0.8)] backdrop-blur sm:hidden"
              : "hidden"
          }
        >
          <QuoteButton
            prefill={quotePrefill}
            installers={quoteInstallers}
            className="inline-flex min-h-12 w-full items-center justify-center rounded-full bg-copper px-4 text-base font-semibold text-white hover:bg-copper-deep"
          >
            Get 3 Free Local Quotes
          </QuoteButton>
        </div>
      </section>
    </>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <li className="rounded-3xl border border-stone-200 bg-white px-4 py-4">
      <p className="font-serif text-3xl text-moss-deep">{value}</p>
      <p className="mt-1 text-sm font-semibold leading-5 text-ink">{label}</p>
    </li>
  );
}

function quotePrefillFromQuery(query: string): QuotePrefill {
  const trimmed = query.trim();
  if (!trimmed) return {};
  if (/\d/.test(trimmed)) return { postcode: trimmed.toUpperCase() };
  return { town: trimmed };
}

const trustPoints = [
  {
    title: "Emergency Unblocking",
    icon: (
      <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.7">
        <path d="M12 3.5 5.5 6v5.2c0 4.1 2.7 7.3 6.5 8.8 3.8-1.5 6.5-4.7 6.5-8.8V6L12 3.5Z" />
        <path d="m8.8 12 2.1 2.1 4.3-4.4" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    title: "24/7 Emergency Callout",
    icon: (
      <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.7">
        <circle cx="12" cy="12" r="7.5" />
        <path d="M12 8.5V12l2.5 1.5" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    title: "EA / SEPA / NRW Licensed",
    icon: (
      <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.7">
        <path d="M8.5 5.5h2.2l1 2.4-1.5 1a11 11 0 0 0 4.9 4.9l1-1.5 2.4 1v2.2c0 .7-.6 1.3-1.3 1.3A13.2 13.2 0 0 1 7.2 6.8c0-.7.6-1.3 1.3-1.3Z" strokeLinejoin="round" />
      </svg>
    ),
  },
];

function FilterToggle({
  pressed,
  onClick,
  label,
}: {
  pressed: boolean;
  onClick: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={onClick}
      className={
        pressed
          ? "inline-flex min-h-11 max-w-full items-center justify-center gap-2 rounded-full bg-moss-deep px-4 text-center text-sm font-semibold text-white"
          : "inline-flex min-h-11 max-w-full items-center justify-center gap-2 rounded-full border border-stone-200 bg-white px-4 text-center text-sm font-semibold text-ink hover:border-moss"
      }
    >
      <span
        aria-hidden="true"
        className={
          pressed
            ? "h-2.5 w-2.5 rounded-full bg-gold-soft"
            : "h-2.5 w-2.5 rounded-full border border-ink-soft"
        }
      />
      {label}
    </button>
  );
}
