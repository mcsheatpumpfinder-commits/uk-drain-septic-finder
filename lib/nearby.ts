import { compareInstallers, filterInstallers, slugify } from "./format";
import type { LocatedPostcode } from "./postcode-api";
import { looksLikePostcode } from "./postcode-api";
import { parseUkPostcode } from "./readiness";
import type { Installer, ServiceFilter } from "./types";

export const SEARCH_RADIUS_MILES = 30;

export type LookupStatus = "idle" | "loading" | "found" | "miss";

export type ResolvedInstallers = {
  installers: Installer[];
  note: string;
  postcode?: string;
  town?: string;
  widened: boolean;
};

type Scored = { installer: Installer; miles: number | null };

export function milesBetween(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const toRad = (value: number) => (value * Math.PI) / 180;
  const earth = 3958.8;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return 2 * earth * Math.asin(Math.min(1, Math.sqrt(a)));
}

export function installerInCounty(installer: Installer, countySlug: string): boolean {
  if (!countySlug) return true;
  return installer.regions.some((region) => slugify(region) === countySlug);
}

export function rankInstallersNear(
  installers: Installer[],
  origin: LocatedPostcode,
): { installers: Installer[]; mode: "radius" | "area" | "nearest" } {
  const scored = installers.map((installer) => ({
    installer,
    miles:
      installer.latitude != null && installer.longitude != null
        ? milesBetween(origin.latitude, origin.longitude, installer.latitude, installer.longitude)
        : null,
  }));

  const within = scored.filter((item) => item.miles != null && item.miles <= SEARCH_RADIUS_MILES);
  const unnamedLocal = scored.filter((item) => item.miles == null && samePlace(item.installer, origin));
  if (within.length > 0 || unnamedLocal.length > 0) {
    return { installers: sortNear([...within, ...unnamedLocal]), mode: "radius" };
  }

  const area = scored.filter(
    (item) => samePostcodeArea(item.installer, origin) || samePlace(item.installer, origin),
  );
  if (area.length > 0) return { installers: sortNear(area), mode: "area" };

  const nearest = scored
    .filter((item) => item.miles != null)
    .sort((a, b) => (a.miles ?? 0) - (b.miles ?? 0))
    .slice(0, 12);
  if (nearest.length > 0) return { installers: sortNear(nearest), mode: "nearest" };
  return { installers: sortFeatured(installers), mode: "nearest" };
}

export function fallbackInstallersForPostcode(installers: Installer[], raw: string): Installer[] {
  const parsed = parseUkPostcode(raw);
  if (parsed) {
    const district = installers.filter((installer) => outward(installer.postcode)?.district === parsed.district);
    if (district.length > 0) return sortFeatured(district);
    const area = installers.filter((installer) => outward(installer.postcode)?.area === parsed.area);
    if (area.length > 0) return sortFeatured(area);
  }

  const compact = raw.toUpperCase().replace(/[^A-Z0-9]/g, "");
  const prefix = compact.match(/^[A-Z]{1,2}\d{0,2}[A-Z]?/)?.[0] ?? "";
  if (prefix.length >= 2) {
    const matched = installers.filter((installer) =>
      installer.postcode.toUpperCase().replace(/\s+/g, "").startsWith(prefix),
    );
    if (matched.length > 0) return sortFeatured(matched);
  }

  return sortFeatured(installers);
}

export function installersForQuotePicker(
  installers: Installer[],
  hint: { town?: string; postcode?: string },
): Installer[] {
  if (hint.postcode && looksLikePostcode(hint.postcode)) {
    return fallbackInstallersForPostcode(installers, hint.postcode).slice(0, 12);
  }
  const town = hint.town?.trim();
  if (!town) return [];
  const slug = slugify(town);
  const local = installers.filter(
    (installer) =>
      installer.townNames.some((name) => slugify(name) === slug) ||
      installer.regions.some((region) => slugify(region) === slug) ||
      slugify(installer.town) === slug,
  );
  return sortFeatured(local).slice(0, 12);
}

export function resolveInstallerQuery(input: {
  universe: Installer[];
  scope?: Installer[] | null;
  query: string;
  countySlug: string;
  emergencyOnly?: boolean;
  licensedOnly?: boolean;
  services?: ServiceFilter[];
  located: LocatedPostcode | null;
  lookupStatus: LookupStatus;
}): ResolvedInstallers {
  const query = input.query.trim();
  const postcodeSearch = looksLikePostcode(query);
  const source = !query && input.scope ? input.scope : input.universe;
  let pool = source;
  let note = "";
  let postcode: string | undefined;
  let town: string | undefined;
  let widened = false;

  if (postcodeSearch && input.located) {
    const ranked = rankInstallersNear(input.universe, input.located);
    pool = ranked.installers;
    postcode = input.located.display;
    town = input.located.adminDistrict || undefined;
    const place = [input.located.adminDistrict, input.located.region].filter(Boolean).join(", ");
    const where = place ? ` (${place})` : "";
    note =
      ranked.mode === "radius"
        ? `${pool.length === 1 ? "1 specialist" : `${pool.length} specialists`} within 30 miles of ${input.located.display}${where}.`
        : ranked.mode === "area"
          ? `No specialist is based within 30 miles of ${input.located.display}${where}. Showing the same postcode area and region, nearest first.`
          : `Showing the nearest specialists to ${input.located.display}${where}.`;
  } else if (postcodeSearch) {
    pool = fallbackInstallersForPostcode(input.universe, query);
    postcode = query.toUpperCase();
    note =
      input.lookupStatus === "loading"
        ? `Finding specialists near ${query.toUpperCase()}…`
        : `Showing specialists for ${query.toUpperCase()}, including the wider postcode area so the search still has matches.`;
  } else if (query) {
    pool = filterInstallers(input.universe, query, false, false, []);
  } else {
    pool = sortFeatured(source);
  }

  const postcodePool = postcodeSearch ? pool : null;
  if (input.emergencyOnly) pool = pool.filter((installer) => installer.emergency);
  if (input.licensedOnly) pool = pool.filter((installer) => installer.licensed);
  if (input.services && input.services.length > 0) {
    const selected = input.services;
    pool = pool.filter((installer) => selected.some((service) => installer[service]));
  }
  if (postcodePool && pool.length === 0 && postcodePool.length > 0) {
    pool = postcodePool;
    widened = true;
  }

  if (input.countySlug) {
    const narrowed = pool.filter((installer) => installerInCounty(installer, input.countySlug));
    if (narrowed.length === 0 && postcodeSearch && pool.length > 0) {
      widened = true;
    } else {
      pool = narrowed;
    }
  }

  if (postcodeSearch && pool.length === 0 && input.universe.length > 0) {
    pool = input.located
      ? rankInstallersNear(input.universe, input.located).installers
      : fallbackInstallersForPostcode(input.universe, query);
    widened = true;
  }

  return {
    installers: pool,
    note: postcodeSearch ? withResultCount(note, pool.length) : note,
    postcode,
    town,
    widened,
  };
}

function withResultCount(note: string, count: number): string {
  const label = count === 1 ? "1 specialist" : `${count} specialists`;
  if (/^(?:\d+ specialists|1 specialist)/.test(note)) {
    return note.replace(/^(?:\d+ specialists|1 specialist)/, label);
  }
  return note ? `${label}. ${note}` : label;
}

function outward(postcode: string) {
  return parseUkPostcode(postcode);
}

function samePostcodeArea(installer: Installer, origin: LocatedPostcode): boolean {
  const parsed = outward(installer.postcode);
  if (!parsed || !origin.area) return false;
  return parsed.area === origin.area || parsed.district === origin.outcode.replace(/\s+/g, "");
}

function samePlace(installer: Installer, origin: LocatedPostcode): boolean {
  const labels = [installer.regionLabel, installer.town, ...installer.regions, ...installer.townNames]
    .map((value) => value.toLowerCase().trim())
    .filter((value) => value.length >= 4);
  const targets = [origin.region, origin.adminDistrict]
    .map((value) => value.toLowerCase().trim())
    .filter((value) => value.length >= 4);
  return labels.some((label) => targets.some((target) => label.includes(target) || target.includes(label)));
}

function sortNear(items: Scored[]): Installer[] {
  return [...items]
    .sort((a, b) => {
      const aPinned = Boolean(a.installer.isFeatured || a.installer.featured);
      const bPinned = Boolean(b.installer.isFeatured || b.installer.featured);
      if (aPinned !== bPinned) return aPinned ? -1 : 1;
      if (a.miles != null && b.miles != null && a.miles !== b.miles) return a.miles - b.miles;
      if (a.miles != null && b.miles == null) return -1;
      if (a.miles == null && b.miles != null) return 1;
      return a.installer.name.localeCompare(b.installer.name, "en-GB");
    })
    .map((item) => item.installer);
}

function sortFeatured(installers: Installer[]): Installer[] {
  return [...installers].sort(compareInstallers);
}
