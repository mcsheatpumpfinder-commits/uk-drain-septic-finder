"use client";

import { useState } from "react";
import type { QuoteInstallerOption } from "@/lib/quotes";
import type { Installer } from "@/lib/types";
import { InstallerCard } from "./InstallerCard";

export const INSTALLER_PAGE_SIZE = 12;

export function PagedInstallerGrid({
  installers,
  quoteInstallers,
}: {
  installers: Installer[];
  quoteInstallers: QuoteInstallerOption[];
}) {
  const [visible, setVisible] = useState(INSTALLER_PAGE_SIZE);
  const signature = installers.map((installer) => installer.slug).join("|");
  const [pageKey, setPageKey] = useState(signature);
  if (pageKey !== signature) {
    setPageKey(signature);
    setVisible(INSTALLER_PAGE_SIZE);
  }

  const shown = installers.slice(0, visible);
  const remaining = installers.length - shown.length;

  return (
    <>
      <div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {shown.map((installer) => (
          <InstallerCard key={installer.slug} installer={installer} quoteInstallers={quoteInstallers} />
        ))}
      </div>
      {remaining > 0 ? (
        <div className="mt-6 flex justify-center">
          <button
            type="button"
            onClick={() => setVisible((count) => count + INSTALLER_PAGE_SIZE)}
            className="inline-flex min-h-12 items-center justify-center rounded-full bg-moss px-5 text-sm font-semibold text-white hover:bg-moss-deep"
          >
            Show next 12 specialists
          </button>
        </div>
      ) : null}
    </>
  );
}
