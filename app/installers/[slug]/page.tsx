import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { AreaDirectory } from "@/components/AreaDirectory";
import { PageSkeleton } from "@/components/PageSkeleton";
import { areaMetadata } from "@/lib/area-seo";
import { getArea, getIndexableSeoAreas } from "@/lib/installers";

export const dynamicParams = false;

export async function generateStaticParams() {
  const areas = getIndexableSeoAreas();
  if (areas.length === 0) return [{ slug: "directory" }];
  return areas.map((area) => ({ slug: area.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const area = getArea(slug);
  if (!area) return { title: "Drain and septic specialists", robots: { index: false, follow: true } };
  return areaMetadata(area);
}

export default function InstallersRoute({ params }: { params: Promise<{ slug: string }> }) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <InstallersPage params={params} />
    </Suspense>
  );
}

async function InstallersPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const areas = getIndexableSeoAreas();
  if (areas.length === 0 && slug === "directory") {
    return (
      <div className="mx-auto w-full max-w-3xl px-4 py-16 sm:px-6">
        <h1 className="font-serif text-4xl text-ink">No locations are listed yet.</h1>
      </div>
    );
  }
  const area = getArea(slug);
  if (!area || !areas.some((item) => item.slug === slug)) notFound();
  return <AreaDirectory area={area} />;
}
