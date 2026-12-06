import Link from "next/link";
import { initials, installerPlaceLine, installerWebsite, listingCardSummary } from "@/lib/format";
import { installerQuotePrefill, type QuoteInstallerOption } from "@/lib/quotes";
import type { Installer } from "@/lib/types";
import { credentialPills } from "./Badges";
import { QuoteButton } from "./QuoteModal";

const quoteClass =
  "inline-flex min-h-12 items-center justify-center rounded-full bg-copper px-5 text-sm font-semibold text-white shadow-[0_10px_24px_-16px_rgba(196,98,45,0.95)] hover:bg-copper-deep";

export function InstallerCard({
  installer,
  quoteInstallers,
}: {
  installer: Installer;
  quoteInstallers?: QuoteInstallerOption[];
}) {
  const place = installerPlaceLine(installer);
  const featured = installer.isFeatured || installer.featured;
  const websiteUrl = featured ? installerWebsite(installer) : "";
  const quotePrefill = installerQuotePrefill(installer);
  const options = quoteOptionsFor(installer, place, quoteInstallers);
  const summary = installer.summary ? listingCardSummary(installer.summary) : "";
  const pills = credentialPills(installer);

  return (
    <article
      className={
        featured
          ? "flex h-full flex-col rounded-3xl border border-stone-200 bg-white p-4 shadow-[0_12px_32px_-24px_rgba(20,36,28,0.45)] ring-1 ring-gold-line"
          : "flex h-full flex-col rounded-3xl border border-stone-200 bg-white p-4 shadow-[0_12px_32px_-24px_rgba(20,36,28,0.35)]"
      }
    >
      {pills.length > 0 ? (
        <ul className="mb-4 flex flex-wrap gap-1.5">
          {pills.map((pill) => (
            <li key={pill} className={pillClass(pill)}>
              {pill}
            </li>
          ))}
        </ul>
      ) : null}
      <div className="flex items-start gap-3">
        <span
          aria-hidden="true"
          className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-moss-deep font-serif text-sm text-white"
        >
          {initials(installer.name)}
        </span>
        <div className="min-w-0">
          <h3 className="font-serif text-xl leading-tight text-ink">
            <Link href={`/installer/${installer.slug}`} className="hover:text-moss-deep">
              {installer.name}
            </Link>
          </h3>
          {place ? <p className="mt-1 text-sm text-ink-soft">{place}</p> : null}
          {installer.postcode ? (
            <p className="mt-1 text-sm font-semibold tracking-wide text-ink">{installer.postcode}</p>
          ) : null}
        </div>
      </div>
      {summary ? (
        <p className="mt-3 line-clamp-2 text-sm leading-6 text-ink-soft">{summary}</p>
      ) : null}
      <div className="mt-5 flex flex-wrap gap-2">
        {featured && installer.phoneHref ? (
          <a
            href={installer.phoneHref}
            className="inline-flex min-h-11 items-center justify-center rounded-full bg-moss px-4 text-sm font-semibold text-white hover:bg-moss-deep"
          >
            Call {installer.phone}
          </a>
        ) : null}
        {featured && websiteUrl ? (
          <a
            href={websiteUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 max-w-full items-center justify-center rounded-full border border-gold-line bg-gold px-4 text-sm font-semibold text-white hover:bg-moss-deep"
          >
            Visit Website
          </a>
        ) : null}
        <QuoteButton prefill={quotePrefill} installers={options} className={quoteClass}>
          Request Free Quote
        </QuoteButton>
        <Link
          href={`/installer/${installer.slug}`}
          className="inline-flex min-h-11 items-center justify-center rounded-full border border-moss/30 px-4 text-sm font-semibold text-moss-deep hover:bg-moss-soft"
        >
          View profile
        </Link>
      </div>
    </article>
  );
}

function pillClass(pill: string): string {
  if (pill === "Featured & Verified") {
    return "rounded-full border border-gold-line bg-gold-soft px-2.5 py-1 text-xs font-bold tracking-wide text-gold uppercase";
  }
  if (pill === "EA / SEPA / NRW Licensed" || pill === "24/7 Emergency Callout") {
    return "rounded-full bg-moss-deep px-2.5 py-1 text-xs font-semibold text-white";
  }
  return "rounded-full bg-moss-soft px-2.5 py-1 text-xs font-semibold text-moss-deep";
}

function quoteOptionsFor(
  installer: Installer,
  place: string,
  quoteInstallers?: QuoteInstallerOption[],
): QuoteInstallerOption[] {
  const self = { slug: installer.slug, name: installer.name, place: place || installer.postcode };
  const rest = (quoteInstallers ?? []).filter((option) => option.slug !== installer.slug);
  return [self, ...rest].slice(0, 12);
}
