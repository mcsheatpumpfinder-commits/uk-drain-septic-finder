import type { Company, ServiceFilter } from "./types";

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
    ["n/a", "na", "none", "-", "not listed", "not available", "unknown", "null"].includes(normalised)
  );
}

export function primaryPhone(phone: string): string {
  const match = phone.match(/(?:\+44|0)(?:\s*\d){9,10}/);
  return match ? match[0].replace(/\s+/g, " ").trim() : "";
}

export function toTelHref(phone: string): string {
  const compact = primaryPhone(phone).replace(/[^\d+]/g, "");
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

export function websiteLabel(value: string): string {
  try {
    return new URL(value).host.replace(/^www\./, "");
  } catch {
    return value.replace(/^https?:\/\//i, "");
  }
}

export function coverageLabel(company: Pick<Company, "county" | "region">): string {
  if (!company.county) return company.region;
  if (!company.region || company.county.toLowerCase() === company.region.toLowerCase()) return company.county;
  return `${company.county} · ${company.region}`;
}

export function compareCompanies<T extends { featured: boolean; name: string }>(a: T, b: T): number {
  if (a.featured !== b.featured) return a.featured ? -1 : 1;
  return a.name.localeCompare(b.name, "en-GB");
}

export function hasService(company: Pick<Company, ServiceFilter>, service: ServiceFilter): boolean {
  return company[service];
}

const SERVICE_PHRASES: { source: string; key: ServiceFilter }[] = [
  { source: "sewage treatment plants?(?:\\s*/\\s*general binding rules)?", key: "treatment" },
  { source: "general binding rules", key: "treatment" },
  { source: "treatment plants?", key: "treatment" },
  { source: "septic tank emptying", key: "septic" },
  { source: "septic tanks?", key: "septic" },
  { source: "cctv drain surveys?", key: "cctv" },
  { source: "\\bcctv\\b", key: "cctv" },
  { source: "emergency unblocking", key: "unblocking" },
  { source: "drain unblocking", key: "unblocking" },
  { source: "\\bunblocking\\b", key: "unblocking" },
];

function boundaryMatch(text: string, term: string): boolean {
  const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/[\s-]+/g, "[\\s-]+");
  if (!escaped) return false;
  return new RegExp(`(?:^|[^a-z0-9])${escaped}(?=$|[^a-z0-9])`, "i").test(text);
}

function haystack(company: Company): string {
  return [
    company.name,
    company.town,
    ...company.townNames,
    company.county,
    company.region,
    company.postcode,
    company.services,
  ].join(" ");
}

function extractServiceQuery(query: string): { services: ServiceFilter[]; remainder: string } {
  let remainder = ` ${query.toLowerCase()} `;
  const services = new Set<ServiceFilter>();
  for (const phrase of SERVICE_PHRASES) {
    remainder = remainder.replace(new RegExp(phrase.source, "gi"), () => {
      services.add(phrase.key);
      return " ";
    });
  }
  return {
    services: [...services],
    remainder: remainder.replace(/\s+/g, " ").trim(),
  };
}

function matchesRemainder(company: Company, remainder: string): boolean {
  const normalised = remainder.trim().toLowerCase().replace(/\s+/g, " ");
  if (!normalised) return true;
  const compactQuery = normalised.replace(/\s+/g, "");
  const compactPostcode = company.postcode.toLowerCase().replace(/\s+/g, "");
  if (compactQuery.length >= 2 && compactPostcode.includes(compactQuery)) return true;
  const text = haystack(company);
  if (boundaryMatch(text, normalised)) return true;
  const words = normalised.split(" ").filter((word) => word.length >= 2);
  return words.length > 0 && words.every((word) => boundaryMatch(text, word) || compactPostcode.includes(word));
}

export function filterCompanies(
  companies: Company[],
  query: string,
  emergencyOnly: boolean,
  septicOrTreatmentOnly: boolean,
  services: ServiceFilter[],
): Company[] {
  const extracted = extractServiceQuery(query);

  return companies
    .filter((company) => {
      if (emergencyOnly && !company.emergency) return false;
      if (septicOrTreatmentOnly && !(company.septic || company.treatment)) return false;
      if (services.length > 0 && !services.some((service) => hasService(company, service))) return false;
      if (extracted.services.some((service) => !hasService(company, service))) return false;
      return matchesRemainder(company, extracted.remainder);
    })
    .sort(compareCompanies);
}

export function initials(name: string): string {
  const words = name
    .replace(/&/g, " ")
    .split(/[^A-Za-z0-9]+/)
    .filter((word) => word && !/^(ltd|limited|and|the|of|co|uk)$/i.test(word));
  const letters = words.slice(0, 2).map((word) => word[0]?.toUpperCase() ?? "");
  return letters.join("") || "DS";
}

export function offersUnblocking(services: string): boolean {
  return /unblock|blocked drains?|blockage|emergency drain/i.test(services);
}

export function offersCctv(services: string): boolean {
  return /\bcctv\b/i.test(services);
}

export function offersSeptic(services: string): boolean {
  return /\bseptic\b/i.test(services);
}

export function offersTreatment(services: string): boolean {
  return /treatment plant|sewage treatment|general binding rules/i.test(services);
}
