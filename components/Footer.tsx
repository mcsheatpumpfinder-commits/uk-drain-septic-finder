import Link from "next/link";
import { FooterEmail } from "@/components/FooterEmail";
import { FEATURED_FOUNDING_OFFER } from "@/lib/featured-offer";
import { homeownerEmail, listingsEmail, siteName } from "@/lib/site";

const emailClass =
  "inline break-all underline decoration-white/30 underline-offset-4 hover:decoration-white";

const textLink =
  "inline-flex min-h-11 max-w-full items-center break-words underline decoration-white/30 underline-offset-4 hover:decoration-white";

export function Footer() {
  return (
    <footer className="relative z-40 border-t border-white/10 bg-moss-deep text-white">
      <div className="mx-auto grid w-full max-w-6xl grid-cols-1 gap-10 px-4 pt-10 pb-28 sm:px-6 sm:pb-12 lg:grid-cols-[1.3fr_1fr_1fr_1fr] lg:pb-10">
        <div>
          <p className="font-serif text-2xl">{siteName}</p>
          <p className="mt-3 max-w-xl text-sm leading-6 text-white/80">
            Listings are compiled for households comparing drain, septic and sewage treatment specialists.
            24/7 emergency callout and EA, SEPA or NRW carrier licences are shown as supplied in the
            directory. Confirm the licence, the quote and what a callout includes before you book.
          </p>
        </div>
        <div className="text-sm leading-6">
          <p className="font-semibold text-white">Homeowners</p>
          <ul className="mt-2 space-y-1 text-white/80">
            <li>
              <Link className={textLink} href="/">
                Find specialists
              </Link>
            </li>
            <li>
              <Link className={textLink} href="/areas">
                Browse specialists by area
              </Link>
            </li>
            <li>
              <Link className={textLink} href="/services">
                Emergency unblocking and CCTV
              </Link>
            </li>
            <li>
              <Link className={textLink} href="/binding-rules">
                General Binding Rules
              </Link>
            </li>
            <li className="flex min-h-11 flex-wrap items-center gap-x-1">
              Homeowners: <FooterEmail email={homeownerEmail} className={emailClass} />
            </li>
          </ul>
        </div>
        <div className="text-sm leading-6">
          <p className="font-semibold text-white">Are you a specialist?</p>
          <ul className="mt-2 space-y-1 text-white/80">
            <li>
              <Link className={textLink} href="/featured-placement">
                Request featured placement
              </Link>
            </li>
            <li className="max-w-xs pt-1 text-white/80">{FEATURED_FOUNDING_OFFER}</li>
            <li className="flex min-h-11 flex-wrap items-center gap-x-1">
              Listing claims: <FooterEmail email={listingsEmail} className={emailClass} />
            </li>
          </ul>
        </div>
        <div className="text-sm leading-6">
          <p className="font-semibold text-white">Check the official registers</p>
          <ul className="mt-2 space-y-1 text-white/80">
            <li>
              <a
                className={textLink}
                href="https://environment.data.gov.uk/public-register/view/search-waste-carriers-brokers"
                target="_blank"
                rel="noopener noreferrer"
              >
                Environment Agency waste carrier register
              </a>
            </li>
            <li>
              <a
                className={textLink}
                href="https://www.sepa.org.uk/regulations/waste/waste-carriers-and-brokers/"
                target="_blank"
                rel="noopener noreferrer"
              >
                SEPA waste carriers
              </a>
            </li>
            <li>
              <a
                className={textLink}
                href="https://naturalresources.wales/permits-and-permissions/waste-carriers-brokers-and-dealers-public-register/?lang=en"
                target="_blank"
                rel="noopener noreferrer"
              >
                NRW waste carrier register
              </a>
            </li>
            <li>
              <a
                className={textLink}
                href="https://www.gov.uk/guidance/general-binding-rules-small-sewage-discharge-to-the-ground"
                target="_blank"
                rel="noopener noreferrer"
              >
                General Binding Rules on GOV.UK
              </a>
            </li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
