"use client";

import Link from "next/link";
import { useEffect } from "react";

export function UpgradeRedirect() {
  useEffect(() => {
    window.location.replace(`/featured-placement${window.location.search}`);
  }, []);

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-16 sm:px-6">
      <h1 className="font-serif text-4xl text-ink">Featured placement has moved.</h1>
      <p className="mt-4 text-lg leading-8 text-ink-soft">
        <Link href="/featured-placement" className="font-semibold text-moss-deep hover:underline">
          Continue to featured placement
        </Link>
      </p>
    </div>
  );
}
