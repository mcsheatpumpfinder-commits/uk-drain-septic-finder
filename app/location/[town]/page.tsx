import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CompanyCard } from "@/components/CompanyCard";
import { HomeownerGuide } from "@/components/HomeownerGuide";
import { PageSkeleton } from "@/components/PageSkeleton";
import { getArea, getCompaniesForArea, getDirectory } from "@/lib/companies";

export const dynamicParams = false;

export async function generateStaticParams() {
  const { areas } = getDirectory();
  if (areas.length === 0) return [{ town: "directory" }];
  return areas.map((area) => ({ town: area.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ town: string }>;
}): Promise<Metadata> {
  const { town } = await params;
  const area = getArea(town);
  if (!area) notFound();
  const label = area.kind === "region" ? `across ${area.name}` : `in ${area.name}`;
  return {
    title: `Drain and septic specialists ${label}`,
    description: `${area.count} drain, septic and sewage treatment specialists serving ${area.name}, including 24/7 callout, CCTV surveys and licensed tank emptying.`,
    alternates: { canonical: `/location/${area.slug}` },
  };
}

export default function LocationRoute({ params }: { params: Promise<{ town: string }> }) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <LocationPage params={params} />
    </Suspense>
  );
}

async function LocationPage({ params }: { params: Promise<{ town: string }> }) {
  const { town } = await params;
  const area = getArea(town);
  if (!area) notFound();
  const companies = getCompaniesForArea(area);
  const intro =
    area.kind === "region"
      ? `Specialists who list ${area.name} as their county or region.`
      : `Specialists based in ${area.name}, including firms listed against a nearby locality.`;

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
      <nav aria-label="Breadcrumb" className="text-sm text-ink-soft">
        <ol className="flex flex-wrap items-center gap-2">
          <li>
            <Link href="/" className="font-semibold text-navy hover:underline">
              Home
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li>
            <Link href="/#areas" className="font-semibold text-navy hover:underline">
              Areas
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li className="text-ink">{area.name}</li>
        </ol>
      </nav>

      <h1 className="mt-6 max-w-4xl text-4xl font-semibold leading-tight tracking-tight text-ink sm:text-5xl">
        Drain and septic specialists in {area.name}
      </h1>
      <p className="mt-4 max-w-2xl text-lg leading-8 text-ink-soft">{intro}</p>
      <p className="mt-3 text-sm font-semibold text-ink">
        {companies.length === 1 ? "1 specialist" : `${companies.length} specialists`}
        {companies.some((company) => company.featured) ? " · Featured listings are pinned first" : " · Listed alphabetically"}
      </p>

      <div className="mt-6 grid gap-4 md:grid-cols-2">
        {companies.map((company) => (
          <CompanyCard key={company.slug} company={company} />
        ))}
      </div>

      <div className="mt-10">
        <HomeownerGuide place={area.name} />
      </div>
    </div>
  );
}
