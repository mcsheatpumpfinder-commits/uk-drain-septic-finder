export const siteUrl = "https://ukdrainsepticfinder.co.uk";

export const siteName = "UK Drain & Septic Finder";

export const siteDescription =
  "Search UK drain, septic and sewage treatment specialists by town, city, postcode or service. Compare 24/7 emergency callout, CCTV surveys, septic emptying and General Binding Rules work.";

export const homeownerEmail = "hello@ukdrainsepticfinder.co.uk";

export const listingsEmail = "listings@ukdrainsepticfinder.co.uk";

export const web3formsAccessKey = "c95085bf-626f-487f-8355-b39b32fd20df";

export function formSubject(detail: string): string {
  const trimmed = detail.trim();
  return trimmed.startsWith(siteName) ? trimmed : `${siteName} — ${trimmed}`;
}
