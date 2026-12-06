export type ParsedPostcode = {
  area: string;
  district: string;
  display: string;
};

export function parseUkPostcode(value: string): ParsedPostcode | null {
  const compact = value.toUpperCase().replace(/[^A-Z0-9]/g, "");
  const match = compact.match(/^([A-Z]{1,2})(\d{1,2})([A-Z])?(\d[A-Z]{2})?$/);
  if (!match) return null;
  const district = `${match[1]}${match[2]}${match[3] ?? ""}`;
  const inward = match[4] ?? "";
  return {
    area: match[1],
    district,
    display: inward ? `${district} ${inward}` : district,
  };
}
