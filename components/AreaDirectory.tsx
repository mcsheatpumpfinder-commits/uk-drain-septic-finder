import Link from "next/link";
import { AreaInstallerBrowser } from "@/components/AreaInstallerBrowser";
import { FeaturedSpotPrompt } from "@/components/FeaturedSpotPrompt";
import { HomeownerGuide } from "@/components/HomeownerGuide";
import { InstallerCard } from "@/components/InstallerCard";
import { LocationQuote } from "@/components/LocationQuote";
import { QuoteButton } from "@/components/QuoteModal";
import {
  areaHref,
  areaIsIndexable,
  areaPageDescription,
  areaPageTitle,
  bindingRulesHref,
  getNearbyAreas,
  getNearestServingInstallers,
  servicesHref,
} from "@/lib/area-seo";
import { getDirectory, getInstallersForArea, getParentCounty } from "@/lib/installers";
import { toQuoteOptions, type QuotePrefill } from "@/lib/quotes";
import { siteUrl } from "@/lib/site";
import type { Area, Installer } from "@/lib/types";

export function AreaDirectory({ area }: { area: Area }) {
  const directory = getDirectory();
  const local = getInstallersForArea(area);
  const thin = !areaIsIndexable(area);
  const nearest = thin ? getNearestServingInstallers(area) : [];
  const shown = thin ? nearest : local;
  const parent = getParentCounty(area);
  const group = directory.groups.find((item) => item.region.slug === area.slug);
  const nearby = getNearbyAreas(area);
  const counties = directory.groups.map((item) => ({
    name: item.region.name,
    slug: item.region.slug,
  }));
  const prefill = quotePrefill(area);
  const description = areaPageDescription(area.name, area.count);
  const title = areaPageTitle(area.name);
  const faqs = areaFaqs(area, local);
  const schema = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: title,
    description,
    url: `${siteUrl}${areaHref(area.slug)}`,
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: shown.length,
      itemListElement: shown.map((installer, index) => ({
        "@type": "ListItem",
        position: index + 1,
        url: `${siteUrl}/installer/${installer.slug}`,
        name: installer.name,
      })),
    },
  };
  const faqLd =
    faqs.length > 0
      ? {
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: faqs.map((faq) => ({
            "@type": "Question",
            name: faq.question,
            acceptedAnswer: { "@type": "Answer", text: faq.answer },
          })),
        }
      : null;

  return (
    <div className="mx-auto w-full max-w-6xl px-4 pt-8 pb-28 sm:px-6 sm:py-12">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      {faqLd ? (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }} />
      ) : null}
      <nav aria-label="Breadcrumb" className="text-sm text-ink-soft">
        <ol className="flex flex-wrap items-center gap-2">
          <li>
            <Link href="/" className="font-semibold text-moss-deep hover:underline">
              Home
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li>
            <Link href="/areas" className="font-semibold text-moss-deep hover:underline">
              Areas
            </Link>
          </li>
          {parent && parent.slug !== area.slug ? (
            <>
              <li aria-hidden="true">/</li>
              <li>
                <Link href={areaHref(parent.slug)} className="font-semibold text-moss-deep hover:underline">
                  {parent.name}
                </Link>
              </li>
            </>
          ) : null}
          <li aria-hidden="true">/</li>
          <li className="text-ink">{area.name}</li>
        </ol>
      </nav>

      <h1 className="mt-6 max-w-4xl font-serif text-4xl leading-tight text-ink sm:text-5xl">
        Drain and septic specialists in {area.name}
      </h1>
      <FeaturedSpotPrompt town={area.name} />
      <p className="mt-4 max-w-2xl text-lg leading-8 text-ink-soft">{description}</p>
      <p className="mt-3 text-sm font-semibold text-ink">
        {local.length === 1 ? "1 specialist" : `${local.length} specialists`} listed for {area.name}
        {` · ${local.filter((installer) => installer.emergency).length} with 24/7 emergency callout · ${local.filter((installer) => installer.licensed).length} with an EA, SEPA or NRW licence`}
        {local.some((installer) => installer.featured) ? " · Featured listings are pinned first" : ""}
      </p>
      {parent && parent.slug !== area.slug ? (
        <p className="mt-3">
          <Link href={areaHref(parent.slug)} className="text-sm font-semibold text-moss-deep hover:underline">
            View all specialists in {parent.name} →
          </Link>
        </p>
      ) : null}
      <div className="mt-5">
        <LocationQuote town={area.name} prefill={prefill} installers={shown} />
      </div>

      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        <Link
          href={bindingRulesHref(area.name)}
          className="flex items-center justify-between gap-3 rounded-2xl border border-line bg-moss-soft px-4 py-3 text-sm font-semibold text-moss-deep hover:border-moss"
        >
          General Binding Rules for septic tanks in {area.name} →
        </Link>
        <Link
          href={servicesHref(area.name)}
          className="flex items-center justify-between gap-3 rounded-2xl border border-line bg-white px-4 py-3 text-sm font-semibold text-moss-deep hover:border-moss"
        >
          Emergency unblocking, CCTV surveys and septic emptying in {area.name} →
        </Link>
      </div>

      {thin ? (
        <section className="mt-10" aria-labelledby="nearest-installers">
          <h2 id="nearest-installers" className="font-serif text-3xl text-ink">
            Nearest licensed specialists serving {area.name}
          </h2>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-ink-soft">
            {area.name} has fewer than two specialists listed directly. These licensed firms cover the
            same region or a neighbouring area, with featured listings first.
          </p>
          {nearest.length > 0 ? (
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              {nearest.map((installer) => (
                <InstallerCard key={installer.slug} installer={installer} quoteInstallers={toQuoteOptions(nearest)} />
              ))}
            </div>
          ) : (
            <p className="mt-4 text-sm leading-6 text-ink-soft">
              No licensed specialist is listed in the surrounding region yet. Send a quote request and we
              will reply about specialists who cover the wider area.
            </p>
          )}
          <div className="mt-5">
            <QuoteButton
              prefill={prefill}
              installers={toQuoteOptions(nearest.length > 0 ? nearest : local)}
              className="inline-flex min-h-12 items-center justify-center rounded-full bg-copper px-5 text-sm font-semibold text-white hover:bg-copper-deep"
            >
              Get 3 Free Local Quotes
            </QuoteButton>
          </div>
        </section>
      ) : (
        <AreaInstallerBrowser
          installers={directory.installers}
          scope={local}
          counties={counties}
          placeName={area.name}
        />
      )}

      {group && group.towns.length > 0 ? (
        <section className="mt-10">
          <h2 className="font-serif text-2xl text-ink">Towns in {group.region.name}</h2>
          <ul className="mt-4 flex flex-wrap gap-2">
            {group.towns.map((town) => (
              <li key={town.slug}>
                <Link
                  href={areaHref(town.slug)}
                  className="inline-flex min-h-11 items-center rounded-full bg-white px-3 text-sm font-semibold text-moss-deep ring-1 ring-line hover:ring-moss"
                >
                  {town.name}
                  <span className="ml-2 text-ink-soft">{town.count}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {faqs.length > 0 ? (
        <section className="mt-12">
          <h2 className="font-serif text-3xl text-ink">Questions about drainage in {area.name}</h2>
          <div className="mt-4 space-y-3">
            {faqs.map((faq) => (
              <article key={faq.question} className="rounded-3xl border border-line bg-paper-2 px-5 py-4">
                <h3 className="font-serif text-2xl text-ink">{faq.question}</h3>
                <p className="mt-2 text-sm leading-6 text-ink-soft">{faq.answer}</p>
              </article>
            ))}
          </div>
        </section>
      ) : null}

      {group ? (
        <section className="mt-10 rounded-3xl bg-moss-deep px-5 py-8 text-white sm:px-8">
          <h2 className="font-serif text-3xl">Get free quotes from specialists in {area.name}</h2>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-white/80">
            Tell us the town and the job. We receive the request and can reply about drain, septic and
            sewage treatment specialists who cover {area.name}.
          </p>
          <div className="mt-5">
            <QuoteButton
              prefill={prefill}
              installers={toQuoteOptions(shown)}
              className="inline-flex min-h-12 items-center justify-center rounded-full bg-copper px-5 text-sm font-semibold text-white hover:bg-copper-deep"
            >
              Get 3 Free Local Quotes
            </QuoteButton>
          </div>
        </section>
      ) : null}

      <div className="mt-10">
        <HomeownerGuide place={area.name} />
      </div>

      {nearby.length > 0 ? (
        <section className="mt-12" aria-labelledby="nearby-areas">
          <h2 id="nearby-areas" className="font-serif text-3xl text-ink">
            Nearby Areas
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-ink-soft">
            Neighbouring towns and regions with specialists listed.
          </p>
          <ul className="mt-4 flex flex-wrap gap-2">
            {nearby.map((place) => (
              <li key={place.slug}>
                <Link
                  href={areaHref(place.slug)}
                  className="inline-flex min-h-11 items-center rounded-full border border-line bg-white px-3 text-sm font-semibold text-ink hover:border-moss hover:text-moss-deep"
                >
                  {place.name}
                  <span className="ml-2 text-ink-soft">{place.count}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}

function quotePrefill(area: Area): QuotePrefill {
  const lower = area.name.toLowerCase();
  const nation = lower.includes("scotland") ? "Scotland" : lower.includes("wales") ? "Wales" : undefined;
  return { town: area.name, nation };
}

function areaFaqs(area: Area, installers: Installer[]): { question: string; answer: string }[] {
  const emergency = installers.filter((installer) => installer.emergency).length;
  const licensed = installers.filter((installer) => installer.licensed).length;
  const directory = getDirectory();
  const group = directory.groups.find((item) => item.region.slug === area.slug);
  const townNames = group?.towns.map((town) => town.name) ?? [];
  const specialistLabel = installers.length === 1 ? "1 listed specialist" : `${installers.length} listed specialists`;
  return [
    {
      question: `How many drain and septic specialists cover ${area.name}?`,
      answer: `${area.name} currently has ${specialistLabel}. ${emergency} list 24/7 emergency callout and ${licensed} show an EA, SEPA or NRW carrier licence. These counts come from the live directory.`,
    },
    {
      question: `Which towns in ${area.name} can I search?`,
      answer:
        townNames.length > 0
          ? `Open a town page for ${formatList(townNames)}. Each page lists specialists based there and firms that say they cover it.`
          : `Specialists list ${area.name} on their profile. Open a company to see the towns named on that listing.`,
    },
    {
      question: `Do I need a licensed tanker in ${area.name}?`,
      answer: `Waste from a septic tank or cesspool should be carried by a business licensed with the Environment Agency, SEPA or Natural Resources Wales. ${licensed} of the specialists listed for ${area.name} show a licence number. Check that number on the official register before you book.`,
    },
    {
      question: `What is a General Binding Rules discharge?`,
      answer:
        "In England, some small sewage discharges to the ground can meet the General Binding Rules instead of needing an environmental permit. The rules do not apply in the same way in Scotland or Wales. A local specialist should confirm which rule covers the tank before anyone alters it.",
    },
  ];
}

function formatList(items: string[]): string {
  if (items.length <= 1) return items[0] ?? "";
  return `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`;
}
