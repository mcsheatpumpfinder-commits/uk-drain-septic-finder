"use client";

import { useEffect, useState } from "react";

export function useAreaQuery(): string {
  const [area, setArea] = useState("");

  useEffect(() => {
    const value = new URLSearchParams(window.location.search).get("area")?.trim() ?? "";
    if (!value) return;
    const handle = window.setTimeout(() => setArea(value), 0);
    return () => window.clearTimeout(handle);
  }, []);

  return area;
}
