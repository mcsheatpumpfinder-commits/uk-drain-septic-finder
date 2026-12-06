/** Client-safe area URLs. Do not import the filesystem directory helpers from here. */
export const AREA_INDEX_MINIMUM = 2;

export function areaHref(slug: string): string {
  return `/areas/${slug}`;
}

export function bindingRulesHref(areaName: string): string {
  return `/binding-rules?area=${encodeURIComponent(areaName)}`;
}

export function servicesHref(areaName: string): string {
  return `/services?area=${encodeURIComponent(areaName)}`;
}

export function areaPageTitle(name: string): string {
  return `Drain & Septic Specialists in ${name} | 24/7 Emergency Callout`;
}

export function areaPageDescription(name: string, count: number): string {
  return `Compare ${count} drain, septic and sewage treatment specialists in ${name}. Filter 24/7 emergency callout, CCTV drain surveys and EA, SEPA or NRW licences, then request a free local quote.`;
}
