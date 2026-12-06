import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { AreaDirectory } from "@/components/AreaDirectory";
import { PageSkeleton } from "@/components/PageSkeleton";
import { areaMetadata } from "@/lib/area-seo";
import { getArea, getDirectory } from "@/lib/installers";

export const dynamicParams = false;

export async function generateStaticParams() {
  const { groups } = getDirectory();
  if (groups.length === 0) return [{ slug: "directory" }];
  return groups.map((group) => ({ slug: group.region.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const area = getArea(slug);
  if (!area) return { title: "Regional drain and septic specialists", robots: { index: false, follow: true } };
  return areaMetadata(area);
}

export default function CountyRoute({ params }: { params: Promise<{ slug: string }> }) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <CountyPage params={params} />
    </Suspense>
  );
}

async function CountyPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const directory = getDirectory();
  const group = directory.groups.find((item) => item.region.slug === slug);
  if (!group) {
    if (slug === "directory" && directory.groups.length === 0) {
      return (
        <div className="mx-auto w-full max-w-3xl px-4 py-16 sm:px-6">
          <h1 className="font-serif text-4xl text-ink">No counties are listed yet.</h1>
        </div>
      );
    }
    notFound();
  }
  const area = getArea(group.region.slug) ?? group.region;
  return <AreaDirectory area={area} />;
}
