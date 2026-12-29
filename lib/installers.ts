import fs from "node:fs";
import path from "node:path";
import { cache } from "react";
import { parseCsv } from "./csv";
import {
  compareInstallers,
  isMissing,
  isYes,
  normalizePlaceName,
  placeAliases,
  slugify,
  textMentionsPlace,
  toTelHref,
  websiteHref,
} from "./format";
import postcodeGeo from "@/data/postcode-geo.json";
import type { SearchPlace, SearchPostcode } from "./search";
import type { Area, Directory, Installer, RegionGroup } from "./types";

type GeoPoint = {
  latitude?: number;
  longitude?: number;
};

const GEO = postcodeGeo as Record<string, GeoPoint>;

export const FEATURED_SPOTS_PER_TOWN = 2;

function coordinatesFor(postcode: string): { latitude: number | null; longitude: number | null } {
  const key = postcode.toUpperCase().replace(/\s+/g, "");
  const hit = key ? GEO[key] : undefined;
  if (!hit || typeof hit.latitude !== "number" || typeof hit.longitude !== "number") {
    return { latitude: null, longitude: null };
  }
  return { latitude: hit.latitude, longitude: hit.longitude };
}

const DATA_DIR = path.join(process.cwd(), "data");

const PLACE_PATTERN =
  /\b((?:St\s+)?[A-Z][a-z'’]{2,}(?:-in-[A-Z][a-z'’]+|(?:[ -](?:upon|on|under|le|of|the|by|St|[A-Z][a-z'’]{2,}))){0,4})\b/g;

const BLOCKED_WORDS = new Set([
  "energy",
  "ltd",
  "limited",
  "group",
  "services",
  "service",
  "plumbing",
  "electrical",
  "survey",
  "surveys",
  "design",
  "designs",
  "system",
  "systems",
  "certified",
  "installer",
  "installers",
  "specialist",
  "specialists",
  "solutions",
  "trading",
  "approved",
  "family",
  "drain",
  "drains",
  "drainage",
  "septic",
  "sewage",
  "unblocking",
  "cctv",
  "tanker",
  "tankering",
  "jetting",
  "emptying",
  "treatment",
  "waste",
  "carrier",
  "environment",
  "environmental",
  "binding",
  "rules",
  "emergency",
  "licensed",
  "licence",
  "license",
]);

const BLOCKED_EXACT = new Set([
  "local",
  "specialist",
  "coast",
  "spring",
  "january",
  "february",
  "march",
  "april",
  "may",
  "june",
  "july",
  "august",
  "september",
  "october",
  "november",
  "december",
  "north",
  "south",
  "east",
  "west",
  "greater",
  "england",
  "britain",
  "uk",
  "home",
  "homes",
  "wales",
  "scotland",
  "family",
  "tyne",
  "wear",
  "galloway",
  "airport",
  "scottish",
  "based",
]);

/** Premises and trading names that the coverage parser must not publish as towns. */
const BLOCKED_PLACES = new Set([
  "based",
  "old yarn mills",
  "ransomes europark",
  "riverside works on hull bridge",
  "swift units",
  "harvest cornwall",
  "brayton domain",
  "gapton hall",
  "caistor top",
]);

/**
 * Coverage towns that belong on a county card.
 * "West Bromwich" would otherwise stay in Wider areas because it is only named in a summary.
 */
const COVERAGE_TOWN_PARENT: Record<string, string> = {
  "west-bromwich": "west-midlands",
};

function headerKey(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_|_$/g, "");
}

function cell(row: Record<string, string>, keys: string[]): string {
  for (const key of keys) {
    const value = row[key];
    if (value !== undefined && value.trim()) return value.trim();
  }
  return "";
}

function readCsvRows(): { row: Record<string, string>; sourceFile: string }[] {
  if (!fs.existsSync(DATA_DIR)) return [];
  const files = fs
    .readdirSync(DATA_DIR)
    .filter((file) => file.toLowerCase().endsWith(".csv"))
    .sort((a, b) => a.localeCompare(b, "en-GB"));

  const rows: { row: Record<string, string>; sourceFile: string }[] = [];
  for (const file of files) {
    const text = fs.readFileSync(path.join(DATA_DIR, file), "utf8");
    for (const record of parseCsv(text)) {
      const row: Record<string, string> = {};
      for (const [key, value] of Object.entries(record)) {
        row[headerKey(key)] = value;
      }
      rows.push({ row, sourceFile: file });
    }
  }
  return rows;
}

function splitTown(raw: string): { display: string; names: string[] } {
  if (isMissing(raw)) return { display: "", names: [] };
  const trimmed = raw.trim();
  const parenthetical = trimmed.match(/^([^()]+?)\s*\(([^()]+)\)$/);
  if (parenthetical) {
    const left = normalizePlaceName(parenthetical[1]);
    const inner = normalizePlaceName(parenthetical[2].replace(/^(?:nr|near)\s+/i, ""));
    const near = /^(?:nr|near)\s+/i.test(parenthetical[2]);
    const names = [...new Set([left, inner].filter((part) => part && !isMissing(part)))];
    return {
      display: near && inner ? `${left}, near ${inner}` : names.join(", "),
      names,
    };
  }
  const parts = trimmed.includes(",") ? trimmed.split(",") : [trimmed];
  const names = [
    ...new Set(parts.map((part) => normalizePlaceName(part)).filter((part) => part && !isMissing(part))),
  ];
  return { display: names.join(", "), names };
}

function splitServices(value: string): string[] {
  return value
    .split(/;|\n/)
    .map((part) => part.trim())
    .filter((part) => part && !isMissing(part));
}

function offersUnblocking(services: string): boolean {
  return /unblock|blocked drains?|blockage|emergency drain/i.test(services);
}

function offersCctv(services: string): boolean {
  return /\bcctv\b/i.test(services);
}

function offersSeptic(services: string): boolean {
  return /\bseptic\b/i.test(services);
}

function offersTreatment(services: string): boolean {
  return /treatment plant|sewage treatment|general binding rules/i.test(services);
}

function redactFreeListingCopy(summary: string): string {
  return summary
    .replace(/\s*\((?:\+44[\s-]?|0)[\d\s()-]{8,}\d\)/g, "")
    .replace(/(?:\+44[\s-]?|0)\d[\d\s()-]{8,}\d/g, "")
    .replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, "")
    .replace(/https?:\/\/\S+/gi, "")
    .replace(/\s{2,}/g, " ")
    .replace(/\s+([,.;])/g, "$1")
    .trim();
}

function inferCoverageKind(name: string): "town" | "region" {
  const lower = name.toLowerCase();
  if (COVERAGE_TOWN_PARENT[slugify(name)]) return "town";
  const townish =
    /\bshields\b/.test(lower) || /(?:upon|-on-|-by-the-|-le-|-in-)/.test(lower);
  if (townish) return "town";
  if (/^(north|south|east|west|greater|mid)\b/.test(lower)) return "region";
  if (lower === "county durham" || lower.startsWith("county ")) return "region";
  if (lower === "dumfries and galloway" || lower === "tyne and wear") return "region";
  if (
    /\b(yorkshire|lancashire|cheshire|cumbria|northumberland|merseyside|wales|riding|teesside|pennines|midlands)\b/.test(
      lower,
    ) ||
    /shire$/.test(lower)
  ) {
    return "region";
  }
  return "town";
}

const PREMISES_PATTERN =
  /\b(mill|mills|farm|estate|park|road|court|industrial|lane|drive|close|esplanade|house|way|airport|hill|wharf|studio|studios|industries|industry|centre|center|box|signal|avenue|crescent|square|yard|gardens|business|works|europark|units|domain|business\s+park|trading\s+estate)\b/i;

function acceptablePlace(place: string, installer: Installer): boolean {
  if (place.length < 4 || place.length > 42) return false;
  const words = place.split(/\s+/).filter(Boolean);
  if (words.length > 5) return false;
  const lower = place.toLowerCase();
  if (BLOCKED_EXACT.has(lower) || BLOCKED_PLACES.has(lower)) return false;
  if (PREMISES_PATTERN.test(place)) return false;
  if (/of england$/i.test(place)) return false;
  if (words.some((word) => BLOCKED_WORDS.has(word.toLowerCase().replace(/[^a-z'’]/g, "")))) {
    return false;
  }
  if (/^the\s+/i.test(place)) return false;
  if (/\bstreet\b/i.test(place) && !/-le-street$/i.test(place)) return false;

  const companyWords = new Set(
    installer.name
      .toLowerCase()
      .split(/[^a-z0-9]+/)
      .filter(Boolean),
  );
  const placeWords = place.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
  const isTownName = installer.townNames.some((name) => slugify(name) === slugify(place));
  if (!isTownName && placeWords.length === 1 && companyWords.has(placeWords[0])) return false;
  if (!isTownName && installer.name.toLowerCase().includes(place.toLowerCase())) return false;
  return true;
}

const COMPOUND_PLACES = ["Dumfries and Galloway", "Tyne and Wear", "North East"];

function extractCoveragePlaces(summary: string, installer: Installer): string[] {
  const places: string[] = [];
  for (const compound of COMPOUND_PLACES) {
    if (summary.toLowerCase().includes(compound.toLowerCase())) places.push(compound);
  }
  const sentences = summary.match(/[^.!?]+[.!?]?/g) ?? [summary];
  for (const sentence of sentences) {
    if (
      !/\b(based|located|cover|covers|covering|serving|serves|across|including|works|operates|branches|pages for|installs|named|names)\b/i.test(
        sentence,
      )
    ) {
      continue;
    }
    for (const match of sentence.matchAll(PLACE_PATTERN)) {
      let place = normalizePlaceName(match[1]);
      if (/^north east england$/i.test(place)) place = "North East";
      if (!acceptablePlace(place, installer)) continue;
      places.push(place);
    }
  }
  return places;
}

function installerServes(installer: Installer, area: Area): boolean {
  if (area.kind === "region") {
    if (installer.regions.some((region) => slugify(region) === area.slug)) return true;
    return listingMentionsPlace(installer, area.name);
  }
  if (installer.townNames.some((name) => slugify(name) === area.slug)) return true;
  return listingMentionsPlace(installer, area.name);
}

function listingMentionsPlace(installer: Installer, placeName: string): boolean {
  return textMentionsPlace(installer.summary, placeName) || textMentionsPlace(installer.services, placeName);
}

function buildInstallers(): Installer[] {
  const slugCounts = new Map<string, number>();
  const seen = new Set<string>();
  const installers: Installer[] = [];

  for (const { row, sourceFile } of readCsvRows()) {
    const name = cell(row, ["business_name", "company_name", "company", "name"]);
    if (!name || isMissing(name)) continue;

    const townInfo = splitTown(cell(row, ["town_city", "town", "city"]));
    const county = cell(row, ["county"]);
    const regionRaw = cell(row, ["region", "county_region"]);
    const postcodeRaw = cell(row, ["postcode", "post_code"]);
    const phoneRaw = cell(row, ["phone", "telephone", "tel"]);
    const emailRaw = cell(row, ["email", "e_mail"]);
    const regionName = !isMissing(regionRaw) ? regionRaw.trim() : !isMissing(county) ? county.trim() : "";
    const regions = regionName ? [regionName] : [];
    const postcode = isMissing(postcodeRaw) ? "" : postcodeRaw.toUpperCase();
    const coordinates = coordinatesFor(postcode);
    const phone = isMissing(phoneRaw) ? "" : phoneRaw;
    const email = !isMissing(emailRaw) && emailRaw.includes("@") ? emailRaw : "";
    const identity = `${name.toLowerCase()}|${postcode}|${phone}`;
    if (seen.has(identity)) continue;
    seen.add(identity);

    const base = slugify(name) || "specialist";
    const count = slugCounts.get(base) ?? 0;
    slugCounts.set(base, count + 1);
    const websiteUrl = websiteHref(cell(row, ["website", "website_url", "url", "web"]));
    const isFeatured = isYes(cell(row, ["featured", "is_featured", "isfeatured"]));
    const servicesOffered = cell(row, ["services_offered", "services"]);
    const summaryRaw = cell(row, ["summary", "description", "about"]);
    const services = servicesOffered || summaryRaw;
    const licenceRaw = cell(row, [
      "licence",
      "license",
      "environment_agency_carrier_license",
      "ea_sepa_nrw_licence",
    ]);
    const licensed = !isMissing(licenceRaw);
    const publicSummary = isMissing(summaryRaw) ? "" : redactFreeListingCopy(summaryRaw);

    installers.push({
      slug: count === 0 ? base : `${base}-${count + 1}`,
      name,
      town: townInfo.display,
      townNames: townInfo.names,
      county: isMissing(county) ? "" : county,
      regions,
      regionLabel: regionName,
      postcode,
      latitude: coordinates.latitude,
      longitude: coordinates.longitude,
      phone: isFeatured ? phone : "",
      phoneHref: isFeatured && phone ? toTelHref(phone) : "",
      website: isFeatured ? websiteUrl : "",
      websiteUrl: isFeatured ? websiteUrl : "",
      email: isFeatured ? email : "",
      services,
      serviceList: splitServices(services),
      emergency: isYes(cell(row, ["emergency_24_7", "emergency"])),
      unblocking: offersUnblocking(services),
      cctv: offersCctv(services),
      septic: offersSeptic(services),
      treatment: offersTreatment(services),
      licence: licensed ? licenceRaw : "",
      licensed,
      featured: isFeatured,
      isFeatured,
      verified: isYes(cell(row, ["verified"])),
      summary: publicSummary,
      sourceFile,
      serviceAreas: [],
    });
  }

  return installers;
}

function rememberArea(
  areas: Map<string, { name: string; kind: "town" | "region" }>,
  aliases: Set<string>,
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
  for (const alias of placeAliases(areas.get(slug)?.name ?? cleaned)) {
    aliases.add(slugify(alias));
  }
}

export const getDirectory = cache((): Directory => {
  const installers = buildInstallers();
  const areaNames = new Map<string, { name: string; kind: "town" | "region" }>();
  const aliases = new Set<string>();

  for (const installer of installers) {
    for (const townName of installer.townNames) rememberArea(areaNames, aliases, townName, "town");
    for (const region of installer.regions) rememberArea(areaNames, aliases, region, "region");
  }

  for (const installer of installers) {
    for (const place of extractCoveragePlaces(installer.summary || installer.services, installer)) {
      const slug = slugify(place);
      if (!slug || areaNames.has(slug) || aliases.has(slug)) continue;
      rememberArea(areaNames, aliases, place, inferCoverageKind(place));
    }
  }

  const areas: Area[] = [];
  for (const [slug, info] of areaNames) {
    const serving = installers.filter((installer) => installerServes(installer, { name: info.name, slug, kind: info.kind, count: 0, emergency: 0, licensed: 0 }));
    const area: Area = {
      name: info.name,
      slug,
      kind: info.kind,
      count: serving.length,
      emergency: serving.filter((installer) => installer.emergency).length,
      licensed: serving.filter((installer) => installer.licensed).length,
    };
    if (area.count > 0) areas.push(area);
  }
  areas.sort((a, b) => a.name.localeCompare(b.name, "en-GB"));

  const areaBySlug = new Map(areas.map((area) => [area.slug, area]));
  for (const installer of installers) {
    installer.serviceAreas = areas
      .filter((area) => installerServes(installer, area))
      .filter((area) => !installer.townNames.some((name) => slugify(name) === area.slug))
      .slice(0, 8)
      .map((area) => ({ name: area.name, slug: area.slug }));
  }

  const structuredRegionSlugs = new Set(installers.flatMap((installer) => installer.regions.map(slugify)));
  const baseTownSlugs = new Set(
    installers.flatMap((installer) => installer.townNames.map((name) => slugify(name))).filter(Boolean),
  );
  const groups: RegionGroup[] = areas
    .filter((area) => area.kind === "region" && structuredRegionSlugs.has(area.slug))
    .map((region) => {
      const towns = new Map<string, Area>();
      for (const installer of installers) {
        if (!installer.regions.some((item) => slugify(item) === region.slug)) continue;
        for (const townName of installer.townNames) {
          const town = areaBySlug.get(slugify(townName));
          if (town?.kind === "town") towns.set(town.slug, town);
        }
      }
      for (const [townSlug, parentSlug] of Object.entries(COVERAGE_TOWN_PARENT)) {
        if (parentSlug !== region.slug) continue;
        const town = areaBySlug.get(townSlug);
        if (town?.kind === "town") towns.set(town.slug, town);
      }
      return {
        region,
        towns: [...towns.values()].sort((a, b) => a.name.localeCompare(b.name, "en-GB")),
      };
    });

  const groupedTownSlugs = new Set(groups.flatMap((group) => group.towns.map((town) => town.slug)));
  const otherAreas = areas.filter((area) => {
    if (area.kind === "region") return !structuredRegionSlugs.has(area.slug);
    return !baseTownSlugs.has(area.slug) && !groupedTownSlugs.has(area.slug);
  });

  return {
    installers,
    areas,
    groups,
    otherAreas,
    stats: {
      total: installers.length,
      emergency: installers.filter((installer) => installer.emergency).length,
      licensed: installers.filter((installer) => installer.licensed).length,
      featured: installers.filter((installer) => installer.featured).length,
      verified: installers.filter((installer) => installer.verified).length,
    },
  };
});

export function getArea(slug: string): Area | undefined {
  return getDirectory().areas.find((area) => area.slug === slug);
}

export function getParentCounty(area: Area): Area | undefined {
  const directory = getDirectory();
  const direct = directory.groups.find((group) => group.region.slug === area.slug);
  if (direct) return direct.region;
  if (area.kind !== "town") return undefined;

  const listed = directory.groups.filter((group) =>
    group.towns.some((town) => town.slug === area.slug),
  );
  if (listed.length === 1) return listed[0].region;

  const scores = new Map<string, number>();
  for (const installer of directory.installers) {
    const basedHere = installer.townNames.some((name) => slugify(name) === area.slug);
    const coversHere =
      !basedHere && installer.serviceAreas.some((serviceArea) => serviceArea.slug === area.slug);
    if (!basedHere && !coversHere) continue;
    for (const region of installer.regions) {
      const slug = slugify(region);
      if (!directory.groups.some((group) => group.region.slug === slug)) continue;
      scores.set(slug, (scores.get(slug) ?? 0) + (basedHere ? 2 : 1));
    }
  }

  const pool = listed.length > 0 ? listed : directory.groups;
  const ranked = [...pool].sort(
    (a, b) => (scores.get(b.region.slug) ?? 0) - (scores.get(a.region.slug) ?? 0),
  );
  const best = ranked.find((group) => (scores.get(group.region.slug) ?? 0) > 0);
  return best?.region ?? listed[0]?.region;
}

export function getInstallersForArea(area: Area): Installer[] {
  return getDirectory()
    .installers.filter((installer) => installerServes(installer, area))
    .sort(compareInstallers);
}

/** Indexable /installers/[slug] pages. Thinner locations are omitted so they are not published. */
export const SEO_LOCATION_MINIMUM = 3;

export function getIndexableSeoAreas(): Area[] {
  const { areas, groups } = getDirectory();
  const counties = new Set(groups.map((group) => group.region.slug));
  return areas.filter((area) => {
    if (area.count < SEO_LOCATION_MINIMUM) return false;
    return area.kind === "town" || counties.has(area.slug);
  });
}

export function installerIsBasedIn(installer: Installer, area: Area): boolean {
  if (area.kind === "region") {
    return installer.regions.some((region) => slugify(region) === area.slug);
  }
  return installer.townNames.some((name) => slugify(name) === area.slug);
}

export function getSeoInstallers(area: Area): Installer[] {
  return getDirectory()
    .installers.filter((installer) => installerServes(installer, area))
    .sort((a, b) => {
      if (a.isFeatured !== b.isFeatured) return a.isFeatured ? -1 : 1;
      const basedDelta = Number(installerIsBasedIn(b, area)) - Number(installerIsBasedIn(a, area));
      if (basedDelta !== 0) return basedDelta;
      return a.name.localeCompare(b.name, "en-GB");
    });
}

export function getInstaller(slug: string): Installer | undefined {
  return getDirectory().installers.find((installer) => installer.slug === slug);
}

export function getRelatedInstallers(installer: Installer): Installer[] {
  const others = getDirectory().installers.filter((candidate) => candidate.slug !== installer.slug);
  const townSlugs = new Set(installer.townNames.map((name) => slugify(name)));
  const sameTown =
    townSlugs.size > 0
      ? others.filter((candidate) =>
          candidate.townNames.some((name) => townSlugs.has(slugify(name))),
        )
      : [];
  const sameRegion = others.filter((candidate) =>
    candidate.regions.some((region) => installer.regions.includes(region)),
  );
  const related = [...sameTown];
  for (const candidate of sameRegion) {
    if (!related.some((item) => item.slug === candidate.slug)) related.push(candidate);
  }
  return related.sort(compareInstallers).slice(0, 3);
}

export function getSearchCatalog(): { places: SearchPlace[]; postcodes: SearchPostcode[] } {
  const { areas, installers } = getDirectory();
  const places: SearchPlace[] = areas.map((area) => ({
    name: area.name,
    slug: area.slug,
    kind: area.kind,
    count: area.count,
  }));
  const placeBySlug = new Map(places.map((place) => [place.slug, place]));
  const postcodes: SearchPostcode[] = [];
  const seen = new Set<string>();

  for (const installer of installers) {
    if (!installer.postcode) continue;
    const compact = installer.postcode.toLowerCase().replace(/\s+/g, "");
    if (compact.length < 2) continue;
    for (const townName of installer.townNames) {
      const slug = slugify(townName);
      const place = placeBySlug.get(slug);
      if (!place || place.kind !== "town") continue;
      const key = `${compact}|${slug}`;
      if (seen.has(key)) continue;
      seen.add(key);
      postcodes.push({
        compact,
        display: installer.postcode.toUpperCase(),
        slug,
        name: place.name,
      });
    }
  }

  return { places, postcodes };
}
