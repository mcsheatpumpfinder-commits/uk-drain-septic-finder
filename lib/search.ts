export type SearchPlace = {
  name: string;
  slug: string;
  kind: "town" | "region";
  count: number;
};

export type SearchPostcode = {
  compact: string;
  display: string;
  slug: string;
  name: string;
};

export type PlaceHit = SearchPlace & {
  hint?: string;
};

export function matchPlaces(
  query: string,
  places: SearchPlace[],
  postcodes: SearchPostcode[],
): PlaceHit[] {
  const normalised = query.trim().toLowerCase().replace(/\s+/g, " ");
  if (normalised.length < 2) return [];

  const scores = new Map<string, { place: SearchPlace; score: number; hint?: string }>();

  function add(place: SearchPlace, score: number, hint?: string) {
    const current = scores.get(place.slug);
    if (!current || score > current.score) scores.set(place.slug, { place, score, hint });
  }

  for (const place of places) {
    const name = place.name.toLowerCase();
    let score = 0;
    if (name === normalised) score = 100;
    else if (name.startsWith(normalised)) score = 80;
    else if (name.split(/[^a-z0-9]+/).some((word) => word.startsWith(normalised))) score = 60;
    else if (name.includes(normalised)) score = 40;
    if (score > 0) add(place, score + (place.kind === "town" ? 3 : 0));
  }

  const compact = normalised.replace(/\s+/g, "");
  if (compact.length >= 2 && /\d/.test(compact)) {
    for (const postcode of postcodes) {
      if (!postcode.compact.startsWith(compact)) continue;
      const place = places.find((item) => item.slug === postcode.slug);
      if (!place) continue;
      add(place, 90, postcode.display);
    }
  }

  return [...scores.values()]
    .sort(
      (a, b) => b.score - a.score || a.place.name.localeCompare(b.place.name, "en-GB"),
    )
    .slice(0, 6)
    .map(({ place, hint }) => ({ ...place, hint }));
}
