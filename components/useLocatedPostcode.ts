"use client";

import { useEffect, useState } from "react";
import { locateUkPostcode, looksLikePostcode, type LocatedPostcode } from "@/lib/postcode-api";
import type { LookupStatus } from "@/lib/nearby";

export function useLocatedPostcode(query: string): {
  status: LookupStatus;
  place: LocatedPostcode | null;
} {
  const [state, setState] = useState<{
    key: string;
    status: LookupStatus;
    place: LocatedPostcode | null;
  }>({ key: "", status: "idle", place: null });

  useEffect(() => {
    const trimmed = query.trim();
    if (!looksLikePostcode(trimmed)) return;
    const controller = new AbortController();
    const handle = window.setTimeout(() => {
      setState({ key: trimmed, status: "loading", place: null });
      locateUkPostcode(trimmed, controller.signal)
        .then((place) => {
          if (controller.signal.aborted) return;
          setState({ key: trimmed, status: place ? "found" : "miss", place });
        })
        .catch((error: unknown) => {
          if (controller.signal.aborted || (error instanceof DOMException && error.name === "AbortError")) {
            return;
          }
          setState({ key: trimmed, status: "miss", place: null });
        });
    }, 320);
    return () => {
      controller.abort();
      window.clearTimeout(handle);
    };
  }, [query]);

  if (!looksLikePostcode(query)) return { status: "idle", place: null };
  if (state.key !== query.trim()) return { status: "loading", place: null };
  return { status: state.status, place: state.place };
}
