import type { Company } from "@/lib/types";

export function Badges({
  company,
}: {
  company: Pick<Company, "featured" | "verified" | "emergency" | "licensed" | "license">;
}) {
  return (
    <ul className="flex flex-wrap gap-2">
      {company.featured ? (
        <li className="rounded-full border border-gold-line bg-gold-soft px-2.5 py-1 text-xs font-bold tracking-wide text-gold uppercase">
          Featured & Verified
        </li>
      ) : null}
      {company.emergency ? (
        <li className="rounded-full bg-blue px-2.5 py-1 text-xs font-semibold text-white">24/7 Emergency Callout</li>
      ) : null}
      {company.licensed ? (
        <li title={`Licence ${company.license}`} className="rounded-full bg-emerald-soft px-2.5 py-1 text-xs font-semibold text-emerald-deep">
          EA / SEPA / NRW Licensed
        </li>
      ) : null}
      {company.verified ? (
        <li className="rounded-full bg-slate-soft px-2.5 py-1 text-xs font-semibold text-navy">Verified Specialist</li>
      ) : null}
    </ul>
  );
}
