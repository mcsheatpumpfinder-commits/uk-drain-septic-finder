"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { siteName } from "@/lib/site";
import { Logo } from "./Logo";

const links = [
  { href: "/", label: "Find Specialists" },
  { href: "/services", label: "Services" },
  { href: "/binding-rules", label: "Binding Rules" },
  { href: "/areas", label: "Areas" },
];

function linkIsActive(href: string, pathname: string): boolean {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function Header() {
  const pathname = usePathname();
  const [hash, setHash] = useState("");

  useEffect(() => {
    const read = () => setHash(window.location.hash);
    read();
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, [pathname]);

  return (
    <header className="sticky top-0 z-40 border-b border-line/80 bg-paper/90 backdrop-blur-md">
      <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-x-4 gap-y-3 px-4 py-3 sm:px-6">
        <Link href="/" className="flex min-w-0 items-center gap-2.5">
          <Logo />
          <span className="truncate font-serif text-lg leading-none text-ink sm:text-xl">
            {siteName}
          </span>
        </Link>
        <nav aria-label="Primary" className="grid w-full grid-cols-2 gap-2 lg:flex lg:w-auto lg:gap-1">
          {links.map((link) => {
            const active = linkIsActive(link.href, pathname) && hash === "";
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={
                  active
                    ? "inline-flex min-h-11 w-full items-center justify-center whitespace-nowrap rounded-full bg-moss-deep px-3 text-sm font-semibold text-white lg:w-auto"
                    : "inline-flex min-h-11 w-full items-center justify-center whitespace-nowrap rounded-full border border-stone-200 bg-white px-3 text-sm font-semibold text-moss-deep hover:bg-moss-soft lg:w-auto lg:border-transparent lg:bg-transparent"
                }
              >
                {link.label}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
