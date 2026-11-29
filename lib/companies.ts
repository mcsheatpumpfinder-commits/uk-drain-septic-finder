import fs from "node:fs";
import path from "node:path";
import { cache } from "react";
import { parseCsv } from "./csv";
import {
  compareCompanies,
  isMissing,
  isYes,
  offersCctv,
  offersSeptic,
  offersTreatment,
  offersUnblocking,
  primaryPhone,
  slugify,
  toTelHref,
  websiteHref,
} from "./format";
import type { Area, Company, Directory, RegionGroup } from "./types";

const DATA_DIR = path.join(process.cwd(), "data");

const REQUIRED_COLUMNS = [
  "company_name",
  "town_city",
  "county",
  "region",
  "postcode",
  "phone",
  "email",
  "website",
  "services_offered",
  "emergency_24_7",
  "environment_agency_carrier_license",
  "featured",
  "verified",
  "notes",
];

function headerKey(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_|_$/g, "");
}

function readCsvRows(): Record<string, string>[] {
  if (!fs.existsSync(DATA_DIR)) return [];
  const files = fs
    .readdirSync(DATA_DIR)
    .filter((file) => file.toLowerCase().endsWith(".csv"))
    .sort((a, b) => a.localeCompare(b, "en-GB"));

  const rows: Record<string, string>[] = [];
  for (const file of files) {
    const text = fs.readFileSync(path.join(DATA_DIR, file), "utf8");
    const records = parseCsv(text);
    records.forEach((record, index) => {
      const row: Record<string, string> = {};
      for (const [key, value] of Object.entries(record)) row[headerKey(key)] = value;
      if (index === 0) {
        const missing = REQUIRED_COLUMNS.filter((key) => !(key in row));
        if (missing.length > 0) {
          throw new Error(`${file} is missing ${missing.join(", ")}`);
        }
      }
      rows.push(row);
    });
  }
  return rows;
}

function splitTown(raw: string): { display: string; names: string[] } {
  if (isMissing(raw)) return { display: "", names: [] };
  const trimmed = raw.trim();
  const parenthetical = trimmed.match(/^([^()]+?)\s*\(([^()]+)\)$/);
  if (parenthetical) {
    const left = parenthetical[1].trim();
    const inner = parenthetical[2].replace(/^(?:nr|near)\s+/i, "").trim();
    const near = /^(?:nr|near)\s+/i.test(parenthetical[2]);
    return {
      display: near ? `${left}, near ${inner}` : `${left}, ${inner}`,
      names: uniqueNames([left, inner]),
    };
  }
  if (trimmed.includes(",")) {
    const names = uniqueNames(trimmed.split(",").map((part) => part.trim()));
    return { display: names.join(", "), names };
  }
  return { display: trimmed, names: uniqueNames([trimmed]) };
}

function uniqueNames(names: string[]): string[] {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const name of names) {
    const cleaned = name.trim();
    const key = cleaned.toLowerCase();
    if (!cleaned || isMissing(cleaned) || seen.has(key)) continue;
    seen.add(key);
    result.push(cleaned);
  }
  return result;
}

function splitServices(value: string): string[] {
  return value
    .split(/;|\n/)
    .map((part) => part.trim())
    .filter((part) => part && !isMissing(part));
}

function canonicalName(name: string): string {
  return slugify(name.replace(/\b(limited|ltd|plc)\b/gi, " "));
}

function identityKeys(name: string, postcode: string, phone: string): string[] {
  const canonical = canonicalName(name);
  const keys: string[] = [];
  const compactPostcode = postcode.toLowerCase().replace(/\s+/g, "");
  const digits = primaryPhone(phone).replace(/\D/g, "");
  if (compactPostcode) keys.push(`${canonical}|pc|${compactPostcode}`);
  if (digits.length >= 10) keys.push(`${canonical}|ph|${digits.slice(-10)}`);
  if (keys.length === 0) keys.push(`${canonical}|solo`);
  return keys;
}

function richness(row: Record<string, string>): number {
  const email = row.email ?? "";
  const license = row.environment_agency_carrier_license ?? "";
  const services = row.services_offered ?? "";
  let score = 0;
  if (isYes(row.featured ?? "")) score += 100;
  if (isYes(row.verified ?? "")) score += 10;
  if (!isMissing(license)) score += 8;
  if (!isMissing(email) && email.includes("@")) score += 4;
  if (isYes(row.emergency_24_7 ?? "")) score += 1;
  score += Math.min(services.length, 200) / 200;
  return score;
}

function buildCompanies(): Company[] {
  const kept: Record<string, string>[] = [];
  const keyToIndex = new Map<string, number>();

  for (const row of readCsvRows()) {
    const name = (row.company_name ?? "").trim();
    if (!name || isMissing(name)) continue;
    const postcode = isMissing(row.postcode ?? "") ? "" : row.postcode.toUpperCase();
    const phone = isMissing(row.phone ?? "") ? "" : row.phone.trim();
    const keys = identityKeys(name, postcode, phone);
    const match = keys.map((key) => keyToIndex.get(key)).find((index) => index !== undefined);
    if (match === undefined) {
      const index = kept.length;
      kept.push({ ...row, postcode, phone, company_name: name });
      for (const key of keys) keyToIndex.set(key, index);
      continue;
    }
    if (richness(row) > richness(kept[match])) {
      kept[match] = { ...row, postcode, phone, company_name: name };
      for (const key of keys) keyToIndex.set(key, match);
    }
  }

  const slugCounts = new Map<string, number>();
  return kept.map((row) => {
    const name = row.company_name;
    const townInfo = splitTown(row.town_city ?? "");
    const county = isMissing(row.county ?? "") ? "" : row.county.trim();
    const region = isMissing(row.region ?? "") ? "" : row.region.trim();
    const services = isMissing(row.services_offered ?? "") ? "" : row.services_offered.trim();
    const emailRaw = row.email ?? "";
    const email = !isMissing(emailRaw) && emailRaw.includes("@") ? emailRaw.trim() : "";
    const licenseRaw = row.environment_agency_carrier_license ?? "";
    const licensed = !isMissing(licenseRaw);
    const base = slugify(name) || "company";
    const count = slugCounts.get(base) ?? 0;
    slugCounts.set(base, count + 1);
    const phone = row.phone ?? "";

    return {
      slug: count === 0 ? base : `${base}-${count + 1}`,
      name,
      town: townInfo.display,
      townNames: townInfo.names,
      county,
      region,
      postcode: row.postcode ?? "",
      phone,
      phoneHref: phone ? toTelHref(phone) : "",
      email,
      website: websiteHref(row.website ?? ""),
      services,
      serviceList: splitServices(services),
      emergency: isYes(row.emergency_24_7 ?? ""),
      unblocking: offersUnblocking(services),
      cctv: offersCctv(services),
      septic: offersSeptic(services),
      treatment: offersTreatment(services),
      license: licensed ? licenseRaw.trim() : "",
      licensed,
      featured: isYes(row.featured ?? ""),
      verified: isYes(row.verified ?? ""),
      serviceAreas: [],
    };
  });
}

function companyServes(company: Company, area: Area): boolean {
  if (area.kind === "region") {
    return slugify(company.region) === area.slug || slugify(company.county) === area.slug;
  }
  return company.townNames.some((name) => slugify(name) === area.slug);
}

function rememberArea(
  areas: Map<string, { name: string; kind: "town" | "region" }>,
  name: string,
  kind: "town" | "region",
) {
  const cleaned = name.trim();
  const slug = slugify(cleaned);
  if (!cleaned || !slug || isMissing(cleaned)) return;
  const existing = areas.get(slug);
  if (!existing) {
    areas.set(slug, { name: cleaned, kind });
  } else if (existing.kind === "region" && kind === "town") {
    areas.set(slug, { name: cleaned, kind: "town" });
  }
}

export const getDirectory = cache((): Directory => {
  const companies = buildCompanies();
  if (companies.length === 0) {
    throw new Error("No specialists were found in data/*.csv");
  }

  const areaNames = new Map<string, { name: string; kind: "town" | "region" }>();
  for (const company of companies) {
    for (const townName of company.townNames) rememberArea(areaNames, townName, "town");
    if (company.county) rememberArea(areaNames, company.county, "region");
    if (company.region) rememberArea(areaNames, company.region, "region");
  }

  const areas: Area[] = [];
  for (const [slug, info] of areaNames) {
    const area: Area = { name: info.name, slug, kind: info.kind, count: 0 };
    area.count = companies.filter((company) => companyServes(company, area)).length;
    if (area.count > 0) areas.push(area);
  }
  areas.sort((a, b) => a.name.localeCompare(b.name, "en-GB"));

  const areaBySlug = new Map(areas.map((area) => [area.slug, area]));
  for (const company of companies) {
    const primary = slugify(company.townNames[0] ?? "");
    company.serviceAreas = areas
      .filter((area) => companyServes(company, area) && area.slug !== primary)
      .sort((a, b) => {
        if (a.kind !== b.kind) return a.kind === "town" ? -1 : 1;
        return a.name.localeCompare(b.name, "en-GB");
      })
      .slice(0, 8)
      .map((area) => ({ name: area.name, slug: area.slug }));
  }

  const structuredRegionSlugs = new Set(companies.map((company) => slugify(company.region)).filter(Boolean));
  const groups: RegionGroup[] = areas
    .filter((area) => area.kind === "region" && structuredRegionSlugs.has(area.slug))
    .map((region) => {
      const towns = new Map<string, Area>();
      for (const company of companies) {
        if (slugify(company.region) !== region.slug) continue;
        for (const townName of company.townNames) {
          const town = areaBySlug.get(slugify(townName));
          if (town?.kind === "town") towns.set(town.slug, town);
        }
      }
      return {
        region,
        towns: [...towns.values()].sort((a, b) => a.name.localeCompare(b.name, "en-GB")),
      };
    });

  const groupedTownSlugs = new Set(groups.flatMap((group) => group.towns.map((town) => town.slug)));
  const otherAreas = areas.filter((area) => {
    if (area.kind === "region") return !structuredRegionSlugs.has(area.slug);
    return !groupedTownSlugs.has(area.slug);
  });

  return {
    companies,
    areas,
    groups,
    otherAreas,
    stats: {
      total: companies.length,
      emergency: companies.filter((company) => company.emergency).length,
      licensed: companies.filter((company) => company.licensed).length,
      verified: companies.filter((company) => company.verified).length,
      featured: companies.filter((company) => company.featured).length,
    },
  };
});

export function getArea(slug: string): Area | undefined {
  return getDirectory().areas.find((area) => area.slug === slug);
}

export function getCompaniesForArea(area: Area): Company[] {
  return getDirectory().companies.filter((company) => companyServes(company, area)).sort(compareCompanies);
}

export function getCompany(slug: string): Company | undefined {
  return getDirectory().companies.find((company) => company.slug === slug);
}

export function getRelatedCompanies(company: Company): Company[] {
  const others = getDirectory().companies.filter((candidate) => candidate.slug !== company.slug);
  const townSlugs = new Set(company.townNames.map((name) => slugify(name)));
  const sameTown = others.filter((candidate) =>
    candidate.townNames.some((name) => townSlugs.has(slugify(name))),
  );
  const sameRegion = others.filter(
    (candidate) =>
      (company.region && candidate.region === company.region) ||
      (company.county && candidate.county === company.county),
  );
  const local = sameTown.sort(compareCompanies);
  const wider = sameRegion
    .filter((candidate) => !local.some((item) => item.slug === candidate.slug))
    .sort(compareCompanies);
  return [...local, ...wider].slice(0, 3);
}
