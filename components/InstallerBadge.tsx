"use client";

import { useState } from "react";
import { siteUrl } from "@/lib/site";

const embedCode = `<!-- Free verified specialist badge. Links back to ${siteUrl} -->
<a href="${siteUrl}" target="_blank" rel="noopener noreferrer" style="display:inline-flex;align-items:center;gap:8px;padding:10px 14px;border-radius:999px;background:#0b3f33;color:#ffffff;font-family:Georgia,'Times New Roman',serif;font-size:14px;line-height:1.2;font-weight:600;text-decoration:none;">
  <span style="display:inline-block;width:8px;height:8px;border-radius:999px;background:#e3cc8e;"></span>
  Verified on UK Drain & Septic Finder
</a>`;

export function InstallerBadge() {
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState("");

  async function copyEmbed() {
    setError("");
    try {
      await navigator.clipboard.writeText(embedCode);
      setCopied(true);
    } catch {
      setCopied(false);
      setError("Select the code below and copy it manually.");
    }
    window.setTimeout(() => setCopied(false), 2000);
  }

  return (
    <section className="rounded-3xl border border-line bg-paper-2 p-5 sm:p-7">
      <p className="text-sm font-bold tracking-wide text-gold uppercase">For listed specialists</p>
      <h2 className="mt-2 font-serif text-3xl text-ink">Free verified specialist badge</h2>
      <p className="mt-3 max-w-2xl text-sm leading-6 text-ink-soft">
        If your company is in the directory, paste this on your website. The badge reads “Verified
        on UK Drain & Septic Finder” and links back to {siteUrl.replace("https://", "")}.
      </p>
      <div className="mt-5">
        <a
          href={siteUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-11 items-center gap-2 rounded-full bg-moss-deep px-4 text-sm font-semibold text-white"
        >
          <span aria-hidden="true" className="h-2 w-2 rounded-full bg-gold-line" />
          Verified on UK Drain & Septic Finder
        </a>
      </div>
      <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center">
        <button
          type="button"
          onClick={copyEmbed}
          className="inline-flex min-h-12 items-center justify-center rounded-full bg-moss px-5 text-sm font-semibold text-white hover:bg-moss-deep"
        >
          {copied ? "Copied" : "Copy Embed Code"}
        </button>
        <p aria-live="polite" className="text-sm font-semibold text-moss-deep">
          {copied ? "Embed code copied." : error}
        </p>
      </div>
      <label className="mt-4 block text-sm font-semibold text-ink">
        Embed code
        <textarea
          readOnly
          rows={6}
          value={embedCode}
          className="mt-2 w-full rounded-2xl border border-line bg-white px-3 py-3 font-mono text-xs leading-5 text-ink"
          onFocus={(event) => event.currentTarget.select()}
        />
      </label>
    </section>
  );
}
