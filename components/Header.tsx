import Link from "next/link";
import { siteName } from "@/lib/site";
import { Logo } from "./Logo";

export function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-line/80 bg-paper/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
        <Link href="/" className="flex min-w-0 items-center gap-2.5">
          <Logo />
          <span className="truncate text-base font-semibold leading-none text-navy sm:text-lg">{siteName}</span>
        </Link>
        <nav aria-label="Primary" className="flex shrink-0 items-center gap-1">
          <Link
            href="/#areas"
            className="inline-flex min-h-11 items-center whitespace-nowrap rounded-full px-3 text-sm font-semibold text-navy hover:bg-emerald-soft"
          >
            Browse areas
          </Link>
          <Link
            href="/upgrade"
            className="inline-flex min-h-11 items-center whitespace-nowrap rounded-full bg-gold-soft px-3 text-sm font-semibold text-gold hover:bg-gold hover:text-white"
          >
            Feature your listing
          </Link>
        </nav>
      </div>
    </header>
  );
}
