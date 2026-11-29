"use client";

import { useMemo, useState } from "react";
import { filterCompanies } from "@/lib/format";
import type { Company, DirectoryStats, ServiceFilter } from "@/lib/types";
import { CompanyCard } from "./CompanyCard";

const SERVICE_CHIPS: { id: ServiceFilter; label: string }[] = [
  { id: "unblocking", label: "Emergency Unblocking" },
  { id: "cctv", label: "CCTV Drain Survey" },
  { id: "septic", label: "Septic Tank Emptying" },
  { id: "treatment", label: "Sewage Treatment Plants / General Binding Rules" },
];

export function DirectoryBrowser({
  companies,
  stats,
}: {
  companies: Company[];
  stats: DirectoryStats;
}) {
  const [query, setQuery] = useState("");
  const [emergencyOnly, setEmergencyOnly] = useState(false);
  const [septicOrTreatmentOnly, setSepticOrTreatmentOnly] = useState(false);
  const [services, setServices] = useState<ServiceFilter[]>([]);
  const results = useMemo(
    () => filterCompanies(companies, query, emergencyOnly, septicOrTreatmentOnly, services),
    [companies, query, emergencyOnly, septicOrTreatmentOnly, services],
  );
  const filtersActive = query.trim().length > 0 || emergencyOnly || septicOrTreatmentOnly || services.length > 0;

  function toggleService(service: ServiceFilter) {
    setServices((current) => (current.includes(service) ? current.filter((item) => item !== service) : [...current, service]));
  }

  function clearFilters() {
    setQuery("");
    setEmergencyOnly(false);
    setSepticOrTreatmentOnly(false);
    setServices([]);
  }

  return (
    <section className="hero-wash">
      <div className="mx-auto w-full max-w-6xl px-4 pb-8 pt-10 sm:px-6 sm:pt-16">
        <p className="text-sm font-semibold tracking-[0.16em] text-emerald uppercase">Town, postcode and service search</p>
        <h1 className="mt-3 max-w-4xl text-4xl font-semibold leading-[1.05] tracking-tight text-navy sm:text-6xl">
          Find drain, septic and sewage treatment specialists near you
        </h1>
        <div className="mt-5 h-1 w-16 rounded-full bg-emerald" />
        <p className="mt-5 max-w-2xl text-lg leading-8 text-ink-soft">
          Search {stats.total} specialists by town, city, postcode or service.
          {stats.emergency > 0 ? ` ${stats.emergency} list 24/7 emergency callout.` : ""}
          {stats.licensed > 0 ? ` ${stats.licensed} show an Environment Agency, SEPA or NRW carrier licence.` : ""}
        </p>

        <form
          className="mt-8 rounded-3xl border border-line bg-paper-2 p-3 shadow-[0_20px_50px_-36px_rgba(15,39,68,0.7)] sm:p-4"
          role="search"
          onSubmit={(event) => event.preventDefault()}
        >
          <label htmlFor="directory-search" className="px-2 text-sm font-semibold text-ink">
            Search the directory
          </label>
          <div className="mt-2 flex flex-col gap-2 sm:flex-row">
            <input
              id="directory-search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Town, city, postcode or service"
              enterKeyHint="search"
              className="min-h-12 w-full rounded-2xl border border-line bg-white px-4 text-base text-ink outline-none placeholder:text-ink-soft/70 focus:border-emerald focus:ring-2 focus:ring-emerald/20"
            />
            <button
              type="submit"
              className="inline-flex min-h-12 items-center justify-center rounded-2xl bg-emerald px-5 text-base font-semibold text-white hover:bg-emerald-deep"
            >
              Search
            </button>
          </div>
          <div className="mt-4 flex flex-wrap gap-2 px-1">
            {SERVICE_CHIPS.map((chip) => (
              <FilterChip
                key={chip.id}
                pressed={services.includes(chip.id)}
                onClick={() => toggleService(chip.id)}
                label={chip.label}
              />
            ))}
          </div>
          <div className="mt-3 flex flex-col gap-2 px-1 sm:flex-row">
            <FilterToggle pressed={emergencyOnly} onClick={() => setEmergencyOnly((value) => !value)} label="24/7 Emergency" />
            <FilterToggle
              pressed={septicOrTreatmentOnly}
              onClick={() => setSepticOrTreatmentOnly((value) => !value)}
              label="Septic & Treatment Plants"
            />
          </div>
        </form>

        <div className="mt-6 flex flex-wrap items-end justify-between gap-3">
          <p aria-live="polite" className="text-sm font-semibold text-ink">
            {results.length === 1 ? "1 specialist" : `${results.length} specialists`}
            {query.trim() ? ` matching “${query.trim()}”` : ""}
          </p>
          {results.some((company) => company.featured) ? (
            <p className="text-sm text-gold">Featured specialists stay at the top.</p>
          ) : null}
        </div>

        {results.length === 0 ? (
          <div className="mt-4 rounded-3xl border border-dashed border-line bg-paper-2 px-5 py-10 text-center">
            <p className="text-2xl font-semibold text-ink">No specialists match that search.</p>
            <p className="mt-2 text-ink-soft">Try a nearby town, a postcode district, or clear the filters.</p>
            {filtersActive ? (
              <button
                type="button"
                onClick={clearFilters}
                className="mt-5 inline-flex min-h-11 items-center rounded-full bg-emerald px-4 text-sm font-semibold text-white"
              >
                Clear search and filters
              </button>
            ) : null}
          </div>
        ) : (
          <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {results.map((company) => (
              <CompanyCard key={company.slug} company={company} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

function FilterChip({ pressed, onClick, label }: { pressed: boolean; onClick: () => void; label: string }) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={onClick}
      className={
        pressed
          ? "inline-flex min-h-11 items-center justify-center rounded-full bg-emerald-deep px-4 text-left text-sm font-semibold text-white"
          : "inline-flex min-h-11 items-center justify-center rounded-full border border-line bg-white px-4 text-left text-sm font-semibold text-ink hover:border-emerald"
      }
    >
      {label}
    </button>
  );
}

function FilterToggle({ pressed, onClick, label }: { pressed: boolean; onClick: () => void; label: string }) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={onClick}
      className={
        pressed
          ? "inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-navy px-4 text-sm font-semibold text-white"
          : "inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-line bg-white px-4 text-sm font-semibold text-ink hover:border-navy"
      }
    >
      <span
        aria-hidden="true"
        className={pressed ? "h-2.5 w-2.5 rounded-full bg-emerald-soft" : "h-2.5 w-2.5 rounded-full border border-ink-soft"}
      />
      {label}
    </button>
  );
}
