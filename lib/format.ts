import type { Installer, ServiceFilter } from "./types";

export function slugify(value: string): string {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/['’]/g, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function isYes(value: string): boolean {
  return ["yes", "true", "y", "1"].includes(value.trim().toLowerCase());
}

export function isMissing(value: string): boolean {
  const normalised = value.trim().toLowerCase();
  return (
    !normalised ||
    [
      "n/a",
      "na",
      "none",
      "-",
      "not listed",
      "area not listed",
      "not available",
      "unknown",
      "null",
    ].includes(normalised)
  );
}

/**
 * Collapse location labels so duplicate town pages are not created.
 * "Bournemouth area" → "Bournemouth". "Kilsyth, Glasgow" → "Kilsyth".
 */
export function normalizePlaceName(value: string): string {
  let trimmed = value.trim().replace(/\s+/g, " ");
  const comma = trimmed.indexOf(",");
  if (comma !== -1) trimmed = trimmed.slice(0, comma).trim();
  trimmed = trimmed.replace(/\s+area$/i, "").trim();
  if (!trimmed || isMissing(trimmed)) return "";
  return trimmed;
}

export function installerPlaceLine(installer: { town: string; county?: string; regionLabel: string }): string {
  const town = normalizePlaceName(installer.town);
  const county = installer.county && !isMissing(installer.county) ? installer.county.trim() : "";
  const region = isMissing(installer.regionLabel) ? "" : installer.regionLabel.trim();
  const place = [town, county && county.toLowerCase() !== town.toLowerCase() ? county : ""]
    .filter(Boolean)
    .join(", ");
  if (!region || region.toLowerCase() === county.toLowerCase() || region.toLowerCase() === town.toLowerCase()) {
    return place || region;
  }
  return [place, region].filter(Boolean).join(" · ");
}

export function toTelHref(phone: string): string {
  const compact = phone.replace(/[^\d+]/g, "");
  if (!compact) return "";
  if (compact.startsWith("+")) return `tel:${compact}`;
  if (compact.startsWith("00")) return `tel:+${compact.slice(2)}`;
  if (compact.startsWith("0")) return `tel:+44${compact.slice(1)}`;
  return `tel:${compact}`;
}

export function phoneE164(phone: string): string {
  return toTelHref(phone).replace(/^tel:/, "");
}

export function websiteHref(value: string): string {
  if (isMissing(value)) return "";
  const trimmed = value.trim();
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

export function installerWebsite(installer: { websiteUrl?: string; website?: string }): string {
  return installer.websiteUrl || installer.website || "";
}

export function websiteLabel(value: string): string {
  try {
    return new URL(value).host.replace(/^www\./, "");
  } catch {
    return value.replace(/^https?:\/\//i, "");
  }
}

export function placeAliases(name: string): string[] {
  const aliases = [name];
  const upon = name.match(/^(.+?) upon /i);
  if (upon && upon[1].length >= 5) aliases.push(upon[1]);
  const byThe = name.match(/^(.+?)-by-the-/i);
  if (byThe && byThe[1].length >= 5) aliases.push(byThe[1]);
  const on = name.match(/^(.+?)-on-/i);
  if (on && on[1].length >= 5) aliases.push(on[1]);
  return [...new Set(aliases)];
}

export function textMentionsPlace(text: string, placeName: string): boolean {
  if (!text || !placeName) return false;
  return placeAliases(placeName).some((alias) => {
    const escaped = alias
      .replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
      .replace(/[\s-]+/g, "[\\s-]+");
    const pattern = new RegExp(`(?:^|[^A-Za-z0-9])${escaped}(?=$|[^A-Za-z0-9])`, "gi");
    for (const match of text.matchAll(pattern)) {
      const index = match.index ?? 0;
      const window = text.slice(Math.max(0, index - 16), index + alias.length + 8);
      if (/^durham$/i.test(alias) && /county[\s-]+durham/i.test(window)) continue;
      return true;
    }
    return false;
  });
}

export function compareInstallers<T extends { featured?: boolean; isFeatured?: boolean; name: string }>(
  a: T,
  b: T,
) {
  const aPinned = Boolean(a.isFeatured ?? a.featured);
  const bPinned = Boolean(b.isFeatured ?? b.featured);
  if (aPinned !== bPinned) return aPinned ? -1 : 1;
  return a.name.localeCompare(b.name, "en-GB");
}

export function filterInstallers(
  installers: Installer[],
  query: string,
  emergencyOnly = false,
  licensedOnly = false,
  services: ServiceFilter[] = [],
): Installer[] {
  const normalised = query.trim().toLowerCase().replace(/\s+/g, " ");
  const compactQuery = normalised.replace(/\s+/g, "");
  const term = normalised.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/[\s-]+/g, "[\\s-]+");
  const termPattern = term ? new RegExp(`(?:^|[^a-z0-9])${term}(?=$|[^a-z0-9])`, "i") : null;

  return installers
    .filter((installer) => {
      if (emergencyOnly && !installer.emergency) return false;
      if (licensedOnly && !installer.licensed) return false;
      if (services.length > 0 && !services.some((service) => installer[service])) return false;
      if (!normalised || !termPattern) return true;
      const haystack = [
        installer.name,
        installer.town,
        ...installer.townNames,
        installer.county,
        installer.regionLabel,
        ...installer.regions,
        installer.postcode,
        installer.services,
        installer.licence,
      ].join(" ");
      if (termPattern.test(haystack)) return true;
      const compactPostcode = installer.postcode.toLowerCase().replace(/\s+/g, "");
      return compactQuery.length >= 2 && compactPostcode.includes(compactQuery);
    })
    .sort(compareInstallers);
}

export function listingCardSummary(summary: string): string {
  return summary.replace(/\s+/g, " ").replace(/;\s*/g, ", ").trim();
}

/** True when two listing fields are the same copy after spacing and punctuation are ignored. */
export function listingCopyMatches(left: string, right: string): boolean {
  const normalise = (value: string) =>
    value
      .toLowerCase()
      .replace(/&/g, " and ")
      .replace(/[^a-z0-9]+/g, " ")
      .trim();
  const a = normalise(left);
  const b = normalise(right);
  return Boolean(a) && a === b;
}

export function listingBlurb(installer: { summary: string; services: string }): string {
  if (installer.summary && !listingCopyMatches(installer.summary, installer.services)) {
    return listingCardSummary(installer.summary);
  }
  return listingCardSummary(installer.services || installer.summary);
}

export function initials(name: string): string {
  const words = name
    .replace(/&/g, " ")
    .split(/[^A-Za-z0-9]+/)
    .filter((word) => word && !/^(ltd|limited|and|the|of|co)$/i.test(word));
  const letters = words.slice(0, 2).map((word) => word[0]?.toUpperCase() ?? "");
  return letters.join("") || "DS";
}

export function cn(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(" ");
}
