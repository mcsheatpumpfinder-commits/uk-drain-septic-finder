import Link from "next/link";
import { initials } from "@/lib/format";
import type { Company } from "@/lib/types";
import { Badges } from "./Badges";
import { ListingActions } from "./ListingActions";

function cardPlace(company: Company): string {
  const town = company.town || "Area not listed";
  if (!company.county || town.toLowerCase().includes(company.county.toLowerCase())) return town;
  return `${town} · ${company.county}`;
}

export function CompanyCard({ company }: { company: Company }) {
  const place = cardPlace(company);

  return (
    <article
      className={
        company.featured
          ? "flex h-full flex-col rounded-3xl border border-gold-line bg-gold-soft/50 p-5 shadow-[0_16px_40px_-28px_rgba(138,100,20,0.9)]"
          : "flex h-full flex-col rounded-3xl border border-line bg-paper-2 p-5 shadow-[0_16px_40px_-32px_rgba(15,39,68,0.45)]"
      }
    >
      <div className="flex items-start gap-3">
        <span aria-hidden="true" className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-navy text-sm font-semibold text-white">
          {initials(company.name)}
        </span>
        <div className="min-w-0">
          <h3 className="text-2xl font-semibold leading-tight text-ink">
            <Link href={`/company/${company.slug}`} className="hover:text-emerald-deep">
              {company.name}
            </Link>
          </h3>
          <p className="mt-1 text-sm text-ink-soft">{place}</p>
          {company.postcode ? <p className="mt-1 text-sm font-semibold tracking-wide text-ink">{company.postcode}</p> : null}
        </div>
      </div>
      <div className="mt-4">
        <Badges company={company} />
      </div>
      {company.serviceList.length > 0 ? (
        <ul className="mt-4 flex flex-wrap gap-1.5">
          {company.serviceList.slice(0, 3).map((service) => (
            <li key={service} className="rounded-full bg-paper px-2.5 py-1 text-xs font-semibold text-ink-soft">
              {service}
            </li>
          ))}
        </ul>
      ) : null}
      <ListingActions company={company} variant="card" />
    </article>
  );
}
