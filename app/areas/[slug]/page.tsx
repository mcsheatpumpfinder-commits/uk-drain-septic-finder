import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { AreaDirectory } from "@/components/AreaDirectory";
import { PageSkeleton } from "@/components/PageSkeleton";
import { areaMetadata } from "@/lib/area-seo";
import { getArea, getDirectory } from "@/lib/installers";

export const dynamicParams = false;

export async function generateStaticParams() {
  const { areas } = getDirectory();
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

export default function AreaRoute({ params }: { params: Promise<{ slug: string }> }) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <AreaPage params={params} />
    </Suspense>
  );
}

async function AreaPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const area = getArea(slug);
  if (!area) {
    if (slug === "directory" && getDirectory().areas.length === 0) {
      return (
        <div className="mx-auto w-full max-w-3xl px-4 py-16 sm:px-6">
          <h1 className="font-serif text-4xl text-ink">No areas are listed yet.</h1>
        </div>
      );
    }
    notFound();
  }
  return <AreaDirectory area={area} />;
}
