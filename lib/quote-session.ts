import { readQuotePrefill, type QuotePrefill } from "./quotes";

const STORAGE_KEY = "drain-quote-prefill";

export function readQuoteContext(): QuotePrefill {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== "object") return {};
    return cleanPrefill(parsed as QuotePrefill);
  } catch {
    return {};
  }
}

export function rememberQuoteContext(partial: QuotePrefill): void {
  if (typeof window === "undefined") return;
  const next = overlay(readQuoteContext(), partial);
  window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(next));
}

export function mergeQuotePrefill(explicit: QuotePrefill = {}): QuotePrefill {
  const params = typeof window === "undefined" ? new URLSearchParams() : new URLSearchParams(window.location.search);
  const fromUrl = readQuotePrefill(params, explicit.town || params.get("town") || "");
  return overlay(overlay(readQuoteContext(), fromUrl), explicit);
}

function overlay(base: QuotePrefill, extra: QuotePrefill): QuotePrefill {
  const next: QuotePrefill = { ...base };
  for (const [key, value] of Object.entries(extra) as [keyof QuotePrefill, string | undefined][]) {
    if (typeof value === "string" && value.trim()) next[key] = value.trim();
  }
  return next;
}

function cleanPrefill(value: QuotePrefill): QuotePrefill {
  const next: QuotePrefill = {};
  for (const [key, field] of Object.entries(value) as [keyof QuotePrefill, string | undefined][]) {
    if (typeof field === "string" && field.trim()) next[key] = field.trim();
  }
  return next;
}
