"use client";

import { useEffect, useRef } from "react";

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/** Cloudflare Email Address Obfuscation encodes the address as XOR hex in data-cfemail. */
function decodeCfEmail(encoded: string): string {
  const hex = encoded.trim();
  if (!/^[0-9a-fA-F]+$/.test(hex) || hex.length < 4 || hex.length % 2 !== 0) return "";
  const key = Number.parseInt(hex.slice(0, 2), 16);
  let email = "";
  for (let index = 2; index < hex.length; index += 2) {
    email += String.fromCharCode(Number.parseInt(hex.slice(index, index + 2), 16) ^ key);
  }
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? email : "";
}

function encodedFrom(anchor: HTMLAnchorElement): string {
  const fromAttribute =
    anchor.getAttribute("data-cfemail") ||
    anchor.querySelector("[data-cfemail]")?.getAttribute("data-cfemail") ||
    "";
  if (fromAttribute) return fromAttribute;
  const href = anchor.getAttribute("href") ?? "";
  const marker = "email-protection#";
  const markerAt = href.indexOf(marker);
  return markerAt === -1 ? "" : href.slice(markerAt + marker.length);
}

/**
 * Footer address that stays readable in the static export.
 * <!--email_off--> tells Cloudflare not to rewrite the mailto link, and the
 * effect restores a link if obfuscation still replaces it with [email protected].
 */
export function FooterEmail({ email, className }: { email: string; className: string }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const anchor = ref.current?.querySelector("a");
    if (!anchor) return;
    const decoded = decodeCfEmail(encodedFrom(anchor));
    const text = anchor.textContent ?? "";
    const obfuscated =
      /\[email\s+protected\]/i.test(text) ||
      anchor.classList.contains("__cf_email__") ||
      (anchor.getAttribute("href") ?? "").includes("email-protection");
    if (!decoded || !obfuscated) return;
    anchor.href = `mailto:${decoded}`;
    anchor.textContent = decoded;
    anchor.removeAttribute("data-cfemail");
    anchor.classList.remove("__cf_email__");
  }, []);

  const html = `<!--email_off--><a class="${escapeHtml(className)}" href="mailto:${escapeHtml(email)}">${escapeHtml(email)}</a><!--/email_off-->`;

  return <span ref={ref} suppressHydrationWarning dangerouslySetInnerHTML={{ __html: html }} />;
}
