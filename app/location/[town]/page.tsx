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
  if (!area) return { title: "Drain and septic specialists", robots: { index: false, follow: true } };
  return areaMetadata(area);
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
  if (!area) {
    if (town === "directory" && getDirectory().areas.length === 0) {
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
