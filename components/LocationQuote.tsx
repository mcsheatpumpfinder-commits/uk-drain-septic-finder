"use client";

import { useEffect, useState } from "react";
import { mergeQuotePrefill, rememberQuoteContext } from "@/lib/quote-session";
import { readQuotePrefill, toQuoteOptions, type QuoteInstallerOption, type QuotePrefill } from "@/lib/quotes";
import type { Installer } from "@/lib/types";
import { QuoteModal } from "./QuoteModal";

const buttonClass =
  "inline-flex min-h-12 items-center justify-center rounded-full bg-copper px-5 text-sm font-semibold text-white hover:bg-copper-deep";

export function LocationQuote({
  town,
  prefill,
  installers,
  sticky = true,
}: {
  town: string;
  prefill?: QuotePrefill;
  installers?: Installer[];
  sticky?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [fromUrl, setFromUrl] = useState<QuotePrefill>({});
  const [resolved, setResolved] = useState<QuotePrefill>({ town });

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const urlPrefill = readQuotePrefill(params, town);
    rememberQuoteContext(urlPrefill);
    const openFromUrl = params.get("quotes") === "1";
    const merged = mergeQuotePrefill({ ...urlPrefill, ...prefill, town: prefill?.town || town });
    const handle = window.setTimeout(() => {
      setFromUrl(urlPrefill);
      if (openFromUrl) {
        setResolved(merged);
        setOpen(true);
      }
    }, 0);
    return () => window.clearTimeout(handle);
  }, [prefill, town]);

  const quoteInstallers: QuoteInstallerOption[] = toQuoteOptions(installers ?? []);
  const draft: QuotePrefill = {
    ...fromUrl,
    ...prefill,
    town: prefill?.town || fromUrl.town || town,
  };

  function openQuote() {
    const merged = mergeQuotePrefill(draft);
    rememberQuoteContext(merged);
    setResolved(merged);
    setOpen(true);
  }

  return (
    <>
      <button type="button" onClick={openQuote} className={buttonClass}>
        Get 3 Free Local Quotes
      </button>
      {sticky ? (
        <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-paper/95 p-3 shadow-[0_-12px_30px_-24px_rgba(20,36,28,0.8)] backdrop-blur sm:hidden">
          <button
            type="button"
            onClick={openQuote}
            className="inline-flex min-h-12 w-full items-center justify-center rounded-full bg-copper px-4 text-base font-semibold text-white hover:bg-copper-deep"
          >
            Get 3 Free Local Quotes
          </button>
        </div>
      ) : null}
      {open ? (
        <QuoteModal prefill={resolved} installers={quoteInstallers} onClose={() => setOpen(false)} />
      ) : null}
    </>
  );
}
