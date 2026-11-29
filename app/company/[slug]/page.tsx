import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Badges } from "@/components/Badges";
import { CompanyCard } from "@/components/CompanyCard";
import { ListingActions } from "@/components/ListingActions";
import { PageSkeleton } from "@/components/PageSkeleton";
import { coverageLabel, phoneE164, primaryPhone, slugify, websiteLabel } from "@/lib/format";
import { getCompany, getDirectory, getRelatedCompanies } from "@/lib/companies";

export const dynamicParams = false;

export async function generateStaticParams() {
  const { companies } = getDirectory();
  if (companies.length === 0) return [{ slug: "directory" }];
  return companies.map((company) => ({ slug: company.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const company = getCompany(slug);
  if (!company) notFound();
  const place = company.town || company.region || company.county || "the UK";
  return {
    title: company.name,
    description: company.services
      ? company.services.slice(0, 155)
      : `${company.name} is a drain and septic specialist in ${place}.`,
    alternates: { canonical: `/company/${company.slug}` },
  };
}

export default function CompanyRoute({ params }: { params: Promise<{ slug: string }> }) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <CompanyPage params={params} />
    </Suspense>
  );
}

async function CompanyPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const company = getCompany(slug);
  if (!company) notFound();
  const related = getRelatedCompanies(company);
  const place = company.town || "Area not listed";
  const coverage = coverageLabel(company)
    .split(" · ")
    .filter((part) => part && !place.toLowerCase().includes(part.toLowerCase()))
    .join(" · ");
  const crumb = company.townNames[0]
    ? { href: `/location/${slugify(company.townNames[0])}`, label: company.townNames[0] }
    : company.region
      ? { href: `/location/${slugify(company.region)}`, label: company.region }
      : company.county
        ? { href: `/location/${slugify(company.county)}`, label: company.county }
        : null;
  const phoneLabel = primaryPhone(company.phone) || company.phone;
  const schema = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    name: company.name,
    description: company.services || undefined,
    telephone: company.phone ? phoneE164(company.phone) : undefined,
    email: company.email || undefined,
    url: company.website || undefined,
    identifier: company.license || undefined,
    areaServed: company.townNames,
    knowsAbout: company.serviceList,
    address: {
      "@type": "PostalAddress",
      addressLocality: company.townNames[0] || undefined,
      addressRegion: company.region || company.county || undefined,
      postalCode: company.postcode || undefined,
      addressCountry: "GB",
    },
  };

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 pb-28 sm:px-6 sm:py-12">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      <nav aria-label="Breadcrumb" className="text-sm text-ink-soft">
        <ol className="flex flex-wrap items-center gap-2">
          <li>
            <Link href="/" className="font-semibold text-navy hover:underline">
              Home
            </Link>
          </li>
          {crumb ? (
            <>
              <li aria-hidden="true">/</li>
              <li>
                <Link href={crumb.href} className="font-semibold text-navy hover:underline">
                  {crumb.label}
                </Link>
              </li>
            </>
          ) : null}
          <li aria-hidden="true">/</li>
          <li className="text-ink">{company.name}</li>
        </ol>
      </nav>

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(18rem,0.8fr)]">
        <div>
          <h1 className="text-4xl font-semibold leading-tight tracking-tight text-ink sm:text-5xl">{company.name}</h1>
          <p className="mt-3 text-lg text-ink-soft">
            {place}
            {coverage ? ` · ${coverage}` : ""}
            {company.postcode ? ` · ${company.postcode}` : ""}
          </p>
          <div className="mt-4">
            <Badges company={company} />
          </div>
          {company.serviceList.length > 0 ? (
            <div className="mt-6">
              <h2 className="text-sm font-semibold tracking-[0.12em] text-ink-soft uppercase">Services</h2>
              <ul className="mt-3 space-y-2">
                {company.serviceList.map((service) => (
                  <li key={service} className="flex gap-2 text-sm leading-6 text-ink">
                    <span aria-hidden="true" className="mt-2 h-2 w-2 shrink-0 rounded-full bg-emerald" />
                    <span>{service}</span>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
          {company.serviceAreas.length > 0 ? (
            <div className="mt-6">
              <h2 className="text-sm font-semibold tracking-[0.12em] text-ink-soft uppercase">Also listed for</h2>
              <ul className="mt-3 flex flex-wrap gap-2">
                {company.serviceAreas.map((area) => (
                  <li key={area.slug}>
                    <Link
                      href={`/location/${area.slug}`}
                      className="inline-flex min-h-11 items-center rounded-full bg-white px-3 text-sm font-semibold text-navy ring-1 ring-line hover:ring-emerald"
                    >
                      {area.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>

        <aside className="h-fit rounded-3xl border border-line bg-paper-2 p-5 lg:sticky lg:top-24">
          <h2 className="text-2xl font-semibold text-ink">Contact</h2>
          <dl className="mt-4 space-y-3 text-sm">
            {company.phoneHref ? (
              <div>
                <dt className="font-semibold text-ink-soft">Phone</dt>
                <dd>
                  <a href={company.phoneHref} className="text-lg font-semibold text-navy hover:underline">
                    {phoneLabel}
                  </a>
                  {company.phone !== phoneLabel ? <p className="mt-1 text-ink-soft">{company.phone}</p> : null}
                </dd>
              </div>
            ) : null}
            {company.email ? (
              <div>
                <dt className="font-semibold text-ink-soft">Email</dt>
                <dd>
                  <a href={`mailto:${company.email}`} className="font-semibold break-all text-navy hover:underline">
                    {company.email}
                  </a>
                </dd>
              </div>
            ) : null}
            {company.website ? (
              <div>
                <dt className="font-semibold text-ink-soft">Website</dt>
                <dd>
                  <a href={company.website} target="_blank" rel="noopener noreferrer" className="font-semibold text-navy hover:underline">
                    {websiteLabel(company.website)}
                  </a>
                </dd>
              </div>
            ) : null}
            <div>
              <dt className="font-semibold text-ink-soft">Postcode</dt>
              <dd className="font-semibold text-ink">{company.postcode || "Not listed"}</dd>
            </div>
            <div>
              <dt className="font-semibold text-ink-soft">Carrier licence</dt>
              <dd className="font-semibold text-ink">{company.licensed ? company.license : "Not listed"}</dd>
            </div>
          </dl>
          <div className="mt-5">
            <ListingActions company={company} variant="profile" />
          </div>
        </aside>
      </div>

      {related.length > 0 ? (
        <section className="mt-12">
          <h2 className="text-3xl font-semibold text-ink">Other specialists nearby</h2>
          <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {related.map((candidate) => (
              <CompanyCard key={candidate.slug} company={candidate} />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
