import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Badges } from "@/components/Badges";
import { InstallerBadge } from "@/components/InstallerBadge";
import { InstallerCard } from "@/components/InstallerCard";
import { ListingActions } from "@/components/ListingActions";
import { ListingPitch } from "@/components/ListingPitch";
import { PageSkeleton } from "@/components/PageSkeleton";
import { areaHref } from "@/lib/area-paths";
import { installerPlaceLine, installerWebsite, listingCopyMatches, phoneE164, slugify } from "@/lib/format";
import { getDirectory, getInstaller, getRelatedInstallers } from "@/lib/installers";
import type { Installer } from "@/lib/types";

export const dynamicParams = false;

export async function generateStaticParams() {
  const { installers } = getDirectory();
  if (installers.length === 0) return [{ slug: "directory" }];
  return installers.map((installer) => ({ slug: installer.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const installer = getInstaller(slug);
  if (!installer) notFound();
  const place = installer.town || installer.regionLabel || "the UK";
  const blurb = installer.summary || installer.services;
  return {
    title: installer.name,
    description: blurb
      ? blurb.slice(0, 155)
      : `${installer.name} is a drain and septic specialist in ${place}.`,
    alternates: { canonical: `/installer/${installer.slug}` },
  };
}

export default function InstallerRoute({ params }: { params: Promise<{ slug: string }> }) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <InstallerPage params={params} />
    </Suspense>
  );
}

async function InstallerPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const installer = getInstaller(slug);
  if (!installer) notFound();
  const related = getRelatedInstallers(installer);
  const place = installerPlaceLine(installer);
  const featured = installer.isFeatured || installer.featured;
  const showSummary =
    Boolean(installer.summary) && !listingCopyMatches(installer.summary, installer.services);
  const crumb = installer.townNames[0]
    ? { href: areaHref(slugify(installer.townNames[0])), label: installer.townNames[0] }
    : installer.regions[0]
      ? { href: areaHref(slugify(installer.regions[0])), label: installer.regions[0] }
      : null;
  const websiteUrl = featured ? installerWebsite(installer) : "";
  const schema = {
    "@context": "https://schema.org",
    "@type": "HomeAndConstructionBusiness",
    name: installer.name,
    description: installer.summary || installer.services || undefined,
    telephone: featured && installer.phone ? phoneE164(installer.phone) : undefined,
    email: featured && installer.email ? installer.email : undefined,
    url: featured && websiteUrl ? websiteUrl : undefined,
    identifier: installer.licence || undefined,
    address: {
      "@type": "PostalAddress",
      addressLocality: installer.townNames[0] || undefined,
      addressRegion: installer.regionLabel || undefined,
      postalCode: installer.postcode || undefined,
      addressCountry: "GB",
    },
  };

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 pb-28 sm:px-6 sm:py-12">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      <nav aria-label="Breadcrumb" className="text-sm text-ink-soft">
        <ol className="flex flex-wrap items-center gap-2">
          <li>
            <Link href="/" className="font-semibold text-moss-deep hover:underline">
              Home
            </Link>
          </li>
          {crumb ? (
            <>
              <li aria-hidden="true">/</li>
              <li>
                <Link href={crumb.href} className="font-semibold text-moss-deep hover:underline">
                  {crumb.label}
                </Link>
              </li>
            </>
          ) : null}
          <li aria-hidden="true">/</li>
          <li className="text-ink">{installer.name}</li>
        </ol>
      </nav>

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(18rem,0.8fr)]">
        <div>
          <h1 className="font-serif text-4xl leading-tight text-ink sm:text-5xl">{installer.name}</h1>
          {place || installer.postcode ? (
            <p className="mt-3 text-lg text-ink-soft">
              {place}
              {installer.postcode ? `${place ? " · " : ""}${installer.postcode}` : ""}
            </p>
          ) : null}
          <div className="mt-4">
            <Badges installer={installer} />
          </div>
          {showSummary ? (
            <p className="mt-6 text-base leading-8 text-ink">{installer.summary}</p>
          ) : null}
          {installer.serviceList.length > 0 ? (
            <div className="mt-6">
              <h2 className="text-sm font-semibold tracking-[0.12em] text-ink-soft uppercase">Services</h2>
              <ul className="mt-3 flex flex-wrap gap-2">
                {installer.serviceList.map((service) => (
                  <li
                    key={service}
                    className="inline-flex min-h-11 items-center rounded-full bg-white px-3 text-sm font-semibold text-moss-deep ring-1 ring-line"
                  >
                    {service}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
          {installer.serviceAreas.length > 0 ? (
            <div className="mt-6">
              <h2 className="text-sm font-semibold tracking-[0.12em] text-ink-soft uppercase">
                Also listed for
              </h2>
              <ul className="mt-3 flex flex-wrap gap-2">
                {installer.serviceAreas.map((area) => (
                  <li key={area.slug}>
                    <Link
                      href={areaHref(area.slug)}
                      className="inline-flex min-h-11 items-center rounded-full bg-white px-3 text-sm font-semibold text-moss-deep ring-1 ring-line hover:ring-moss"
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
          <h2 className="font-serif text-2xl text-ink">Contact</h2>
          <dl className="mt-4 space-y-3 text-sm">
            {featured && installer.phoneHref ? (
              <div>
                <dt className="font-semibold text-ink-soft">Phone</dt>
                <dd className="mt-1">
                  <a
                    href={installer.phoneHref}
                    className="inline-flex min-h-11 items-center justify-center rounded-full bg-moss px-4 text-sm font-semibold text-white hover:bg-moss-deep"
                  >
                    Call {installer.phone}
                  </a>
                </dd>
              </div>
            ) : null}
            {featured && installer.email ? (
              <div>
                <dt className="font-semibold text-ink-soft">Email</dt>
                <dd>
                  <a href={`mailto:${installer.email}`} className="font-semibold break-all text-moss-deep hover:underline">
                    {installer.email}
                  </a>
                </dd>
              </div>
            ) : null}
            {featured && websiteUrl ? (
              <div>
                <dt className="font-semibold text-ink-soft">Website</dt>
                <dd className="mt-1">
                  <a
                    href={websiteUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-11 items-center justify-center rounded-full border border-gold-line bg-gold px-4 text-sm font-semibold text-white hover:bg-moss-deep"
                  >
                    Visit Website
                  </a>
                </dd>
              </div>
            ) : null}
            <div>
              <dt className="font-semibold text-ink-soft">Postcode</dt>
              <dd className="font-semibold text-ink">{installer.postcode || "Not listed"}</dd>
            </div>
            {installer.licence ? (
              <div>
                <dt className="font-semibold text-ink-soft">EA / SEPA / NRW licence</dt>
                <dd className="font-semibold text-ink">{installer.licence}</dd>
              </div>
            ) : null}
          </dl>
          <div className="mt-5">
            <ListingActions installer={installer} quoteInstallers={[installer, ...related]} />
          </div>
        </aside>
      </div>

      {related.length > 0 ? (
        <section className="mt-12">
          <h2 className="font-serif text-3xl text-ink">Other specialists nearby</h2>
          <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {related.map((candidate) => (
              <InstallerCard key={candidate.slug} installer={candidate} />
            ))}
          </div>
        </section>
      ) : null}

      <div className="mt-12">
        <InstallerBadge />
      </div>

      {!featured ? (
        <ListingPitch
          installer={installer}
          town={installer.townNames[0] || installer.regions[0] || "your area"}
          featuredInTown={featuredInPlace(installer)}
        />
      ) : null}
    </div>
  );
}

function featuredInPlace(installer: Installer): number {
  const directory = getDirectory();
  const town = installer.townNames[0];
  return directory.installers.filter((candidate) => {
    if (!(candidate.isFeatured || candidate.featured)) return false;
    if (town) return candidate.townNames.some((name) => slugify(name) === slugify(town));
    const region = installer.regions[0];
    if (!region) return false;
    return candidate.regions.some((item) => slugify(item) === slugify(region));
  }).length;
}
