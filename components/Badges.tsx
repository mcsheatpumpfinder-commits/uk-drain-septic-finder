import type { Installer } from "@/lib/types";

export function Badges({
  installer,
  showFeatured = true,
}: {
  installer: Pick<
    Installer,
    "featured" | "isFeatured" | "emergency" | "licensed" | "unblocking" | "cctv" | "septic" | "treatment"
  >;
  showFeatured?: boolean;
}) {
  const pills = credentialPills(installer).filter((pill) => showFeatured || pill !== "Featured & Verified");
  return (
    <ul className="flex flex-wrap gap-2">
      {pills.map((pill) => (
        <li key={pill} className={pillClass(pill)}>
          {pill}
        </li>
      ))}
    </ul>
  );
}

export function credentialPills(
  installer: Pick<
    Installer,
    "featured" | "isFeatured" | "emergency" | "licensed" | "unblocking" | "cctv" | "septic" | "treatment"
  >,
): string[] {
  const pills: string[] = [];
  if (installer.isFeatured || installer.featured) pills.push("Featured & Verified");
  if (installer.emergency) pills.push("24/7 Emergency Callout");
  if (installer.licensed) pills.push("EA / SEPA / NRW Licensed");
  if (installer.unblocking) pills.push("Emergency Unblocking");
  if (installer.cctv) pills.push("CCTV Drain Surveys");
  if (installer.septic) pills.push("Septic Tank Emptying");
  if (installer.treatment) pills.push("Sewage Treatment Plants");
  return pills;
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
