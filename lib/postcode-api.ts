export type LocatedPostcode = {
  query: string;
  display: string;
  latitude: number;
  longitude: number;
  region: string;
  adminDistrict: string;
  outcode: string;
  area: string;
};

const cache = new Map<string, LocatedPostcode>();

export function looksLikePostcode(value: string): boolean {
  const compact = value.toUpperCase().replace(/[^A-Z0-9]/g, "");
  return /^[A-Z]{1,2}\d[A-Z0-9]{0,4}$/.test(compact) && compact.length >= 2 && compact.length <= 7;
}

export async function locateUkPostcode(
  value: string,
  signal?: AbortSignal,
): Promise<LocatedPostcode | null> {
  const compact = value.toUpperCase().replace(/[^A-Z0-9]/g, "");
  if (!looksLikePostcode(compact)) return null;
  const cached = cache.get(compact);
  if (cached) return cached;

  const located = (await locate(compact, signal)) ?? null;
  if (located) cache.set(compact, located);
  return located;
}

async function locate(compact: string, signal?: AbortSignal): Promise<LocatedPostcode | null> {
  if (isFullPostcode(compact)) {
    const full = await fetchPostcode(compact, signal);
    if (full) return full;
    const outcode = outwardCode(compact);
    const outward = outcode ? await fetchOutcode(outcode, signal) : null;
    if (outward) return { ...outward, query: compact, display: formatDisplay(compact) };
  }

  const outward = outwardCode(compact);
  if (outward) {
    const outcode = await fetchOutcode(outward, signal);
    if (outcode) return outcode;
  }

  const suggestion = await fetchAutocomplete(compact, signal);
  if (suggestion) {
    const full = await fetchPostcode(suggestion.replace(/[^A-Z0-9]/g, ""), signal);
    if (full) return { ...full, query: compact };
  }

  const queried = await fetchQuery(compact, signal);
  if (queried) return { ...queried, query: compact };
  return null;
}

function isFullPostcode(compact: string): boolean {
  return /^[A-Z]{1,2}\d[A-Z\d]?\d[A-Z]{2}$/.test(compact);
}

function outwardCode(compact: string): string {
  return compact.match(/^([A-Z]{1,2}\d[A-Z\d]?)/)?.[1] ?? "";
}

function formatDisplay(compact: string): string {
  if (compact.length <= 3) return compact;
  return `${compact.slice(0, -3)} ${compact.slice(-3)}`;
}

function areaOf(outcode: string): string {
  return outcode.match(/^[A-Z]{1,2}/)?.[0] ?? outcode;
}

function firstText(value: unknown): string {
  if (typeof value === "string") return value.trim();
  if (Array.isArray(value)) {
    const text = value.find((item) => typeof item === "string" && item.trim());
    return typeof text === "string" ? text.trim() : "";
  }
  return "";
}

function toLocated(
  query: string,
  latitude: number,
  longitude: number,
  region: unknown,
  adminDistrict: unknown,
  outcode: string,
  display: string,
): LocatedPostcode | null {
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) return null;
  const code = outcode || outwardCode(query);
  return {
    query,
    display: display || formatDisplay(query),
    latitude,
    longitude,
    region: firstText(region),
    adminDistrict: firstText(adminDistrict),
    outcode: code,
    area: areaOf(code),
  };
}

async function fetchPostcode(compact: string, signal?: AbortSignal): Promise<LocatedPostcode | null> {
  const payload = await getJson(`https://api.postcodes.io/postcodes/${encodeURIComponent(compact)}`, signal);
  const result = record(payload);
  if (!result) return null;
  return toLocated(
    compact,
    Number(result.latitude),
    Number(result.longitude),
    result.region,
    result.admin_district,
    typeof result.outcode === "string" ? result.outcode : "",
    typeof result.postcode === "string" ? result.postcode : formatDisplay(compact),
  );
}

async function fetchOutcode(outcode: string, signal?: AbortSignal): Promise<LocatedPostcode | null> {
  const payload = await getJson(`https://api.postcodes.io/outcodes/${encodeURIComponent(outcode)}`, signal);
  const result = record(payload);
  if (!result) return null;
  const code = typeof result.outcode === "string" ? result.outcode : outcode;
  return toLocated(
    outcode,
    Number(result.latitude),
    Number(result.longitude),
    result.region,
    result.admin_district,
    code,
    code,
  );
}

async function fetchAutocomplete(compact: string, signal?: AbortSignal): Promise<string | null> {
  const payload = await getJson(
    `https://api.postcodes.io/postcodes/${encodeURIComponent(compact)}/autocomplete`,
    signal,
  );
  const result = payload && typeof payload === "object" ? (payload as { result?: unknown }).result : null;
  const first = Array.isArray(result) ? result.find((item) => typeof item === "string") : null;
  return typeof first === "string" ? first : null;
}

async function fetchQuery(compact: string, signal?: AbortSignal): Promise<LocatedPostcode | null> {
  const payload = await getJson(
    `https://api.postcodes.io/postcodes?q=${encodeURIComponent(compact)}&limit=1`,
    signal,
  );
  const result = payload && typeof payload === "object" ? (payload as { result?: unknown }).result : null;
  const first = Array.isArray(result) ? result[0] : null;
  if (!first || typeof first !== "object") return null;
  const row = first as Record<string, unknown>;
  return toLocated(
    compact,
    Number(row.latitude),
    Number(row.longitude),
    row.region,
    row.admin_district,
    typeof row.outcode === "string" ? row.outcode : outwardCode(compact),
    typeof row.postcode === "string" ? row.postcode : formatDisplay(compact),
  );
}

async function getJson(url: string, signal?: AbortSignal): Promise<unknown> {
  const response = await fetch(url, { signal, headers: { Accept: "application/json" } });
  if (response.status === 404) return null;
  if (!response.ok) throw new Error(`Postcode lookup failed (${response.status})`);
  return response.json();
}

function record(payload: unknown): Record<string, unknown> | null {
  if (!payload || typeof payload !== "object") return null;
  const result = (payload as { result?: unknown }).result;
  if (!result || typeof result !== "object" || Array.isArray(result)) return null;
  return result as Record<string, unknown>;
}
