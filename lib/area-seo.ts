import type { Metadata } from "next";
import { AREA_INDEX_MINIMUM, areaHref, areaPageDescription, areaPageTitle } from "./area-paths";
import { compareInstallers } from "./format";
import { getDirectory, getInstallersForArea, getParentCounty } from "./installers";
import { milesBetween } from "./nearby";
import type { Area, Installer } from "./types";

export {
  AREA_INDEX_MINIMUM,
  areaHref,
  areaPageDescription,
  areaPageTitle,
  bindingRulesHref,
  servicesHref,
} from "./area-paths";

const NEARBY_MIN = 6;
const NEARBY_MAX = 8;
const NEAREST_INSTALLER_LIMIT = 6;

type Point = { latitude: number; longitude: number };

let centroidCache: Map<string, Point> | null = null;

export function areaIsIndexable(area: Area): boolean {
  return area.count >= AREA_INDEX_MINIMUM;
}

export function areaMetadata(area: Area): Metadata {
  const title = areaPageTitle(area.name);
  const description = areaPageDescription(area.name, area.count);
  const canonical = areaHref(area.slug);
  return {
    title: { absolute: title },
    description,
    alternates: { canonical },
    robots: { index: areaIsIndexable(area), follow: true },
    openGraph: {
      title,
      description,
      url: canonical,
    },
  };
}

export function getNearbyAreas(area: Area): Area[] {
  const directory = getDirectory();
  const parent = getParentCounty(area);
  let peers: Area[] = [];

  if (parent && area.slug === parent.slug) {
    peers = directory.groups
      .map((group) => group.region)
      .filter((region) => region.slug !== area.slug && region.count >= 1);
  } else if (parent) {
    const group = directory.groups.find((item) => item.region.slug === parent.slug);
    peers = (group?.towns ?? []).filter((town) => town.slug !== area.slug && town.count >= 1);
  } else {
    peers = directory.areas.filter(
      (candidate) => candidate.slug !== area.slug && candidate.kind === area.kind && candidate.count >= 1,
    );
  }

  let chosen = takeNearby(area, peers);
  if (chosen.length < NEARBY_MIN) {
    const chosenSlugs = new Set([area.slug, ...chosen.map((item) => item.slug)]);
    const rest = directory.areas.filter((candidate) => !chosenSlugs.has(candidate.slug));
    chosen = [...chosen, ...takeNearby(area, rest)].slice(0, NEARBY_MAX);
  }
  return chosen;
}

function takeNearby(origin: Area, candidates: Area[]): Area[] {
  const indexable = candidates.filter((candidate) => candidate.count >= AREA_INDEX_MINIMUM);
  const ranked = rankByDistance(origin, indexable).slice(0, NEARBY_MAX);
  if (ranked.length >= NEARBY_MIN) return ranked;
  const chosen = new Set(ranked.map((candidate) => candidate.slug));
  const thinner = candidates.filter((candidate) => candidate.count >= 1 && !chosen.has(candidate.slug));
  return [...ranked, ...rankByDistance(origin, thinner)].slice(0, NEARBY_MAX);
}

export function getNearestServingInstallers(area: Area, limit = NEAREST_INSTALLER_LIMIT): Installer[] {
  const parent = getParentCounty(area);
  const sources: Installer[][] = [getInstallersForArea(area)];
  if (parent && parent.slug !== area.slug) sources.push(getInstallersForArea(parent));
  const excluded = new Set([area.slug, parent?.slug].filter((slug): slug is string => Boolean(slug)));
  const regions = getDirectory()
    .groups.map((group) => group.region)
    .filter((region) => !excluded.has(region.slug) && region.count >= 1);
  for (const region of rankByDistance(area, regions)) {
    sources.push(getInstallersForArea(region));
  }

  const seen = new Set<string>();
  const pool: Installer[] = [];
  const take = (predicate: (installer: Installer) => boolean) => {
    for (const source of sources) {
      for (const installer of source.filter(predicate).sort(compareInstallers)) {
        if (seen.has(installer.slug)) continue;
        seen.add(installer.slug);
        pool.push(installer);
        if (pool.length >= limit) return;
      }
    }
  };

  take((installer) => installer.licensed);
  if (pool.length < limit) take((installer) => installer.verified);
  return pool.sort(compareInstallers).slice(0, limit);
}

function rankByDistance(origin: Area, candidates: Area[]): Area[] {
  const centroids = areaCentroids();
  const originPoint = centroids.get(origin.slug);
  if (!originPoint) {
    return [...candidates].sort((a, b) => a.name.localeCompare(b.name, "en-GB"));
  }
  return [...candidates].sort((a, b) => {
    const aPoint = centroids.get(a.slug);
    const bPoint = centroids.get(b.slug);
    if (!aPoint && !bPoint) return a.name.localeCompare(b.name, "en-GB");
    if (!aPoint) return 1;
    if (!bPoint) return -1;
    const aMiles = milesBetween(originPoint.latitude, originPoint.longitude, aPoint.latitude, aPoint.longitude);
    const bMiles = milesBetween(originPoint.latitude, originPoint.longitude, bPoint.latitude, bPoint.longitude);
    if (aMiles !== bMiles) return aMiles - bMiles;
    return a.name.localeCompare(b.name, "en-GB");
  });
}

function areaCentroids(): Map<string, Point> {
  if (centroidCache) return centroidCache;
  const points = new Map<string, Point>();
  for (const area of getDirectory().areas) {
    const located = getInstallersForArea(area).filter(
      (installer): installer is Installer & { latitude: number; longitude: number } =>
        installer.latitude != null && installer.longitude != null,
    );
    if (located.length === 0) continue;
    const latitude = located.reduce((sum, installer) => sum + installer.latitude, 0) / located.length;
    const longitude = located.reduce((sum, installer) => sum + installer.longitude, 0) / located.length;
    points.set(area.slug, { latitude, longitude });
  }
  centroidCache = points;
  return points;
}
