import Link from "next/link";
import { featuredPriceLabel, homeownerEmail, listingsEmail, siteName } from "@/lib/site";

export function Footer() {
  return (
    <footer className="relative z-40 border-t border-white/10 bg-navy text-white">
      <div className="mx-auto grid w-full max-w-6xl gap-8 px-4 py-10 sm:px-6 md:grid-cols-[1.4fr_1fr]">
        <div>
          <p className="text-2xl font-semibold">{siteName}</p>
          <p className="mt-3 max-w-xl text-sm leading-6 text-white/80">
            Listings are compiled for households comparing drain, septic and sewage treatment specialists.
            24/7 cover and carrier licences are shown as supplied in the directory. Confirm the licence,
            the quote and what a callout includes before you book.
          </p>
        </div>
        <div className="text-sm leading-6">
          <p className="font-semibold text-white">Contact</p>
          <ul className="mt-3 space-y-2 text-white/80">
            <li>
              Homeowners:{" "}
              <a className="underline decoration-white/30 underline-offset-4 hover:decoration-white" href={`mailto:${homeownerEmail}`}>
                {homeownerEmail}
              </a>
            </li>
            <li>
              Listing claims:{" "}
              <a className="underline decoration-white/30 underline-offset-4 hover:decoration-white" href={`mailto:${listingsEmail}`}>
                {listingsEmail}
              </a>
            </li>
            <li>
              <Link className="underline decoration-white/30 underline-offset-4 hover:decoration-white" href="/upgrade">
                Featured placement ({featuredPriceLabel})
              </Link>
            </li>
          </ul>
          <p className="mt-6 font-semibold text-white">Check the official registers</p>
          <ul className="mt-3 space-y-2 text-white/80">
            <li>
              <a
                className="underline decoration-white/30 underline-offset-4 hover:decoration-white"
                href="https://environment.data.gov.uk/public-register/view/search-waste-carriers-brokers"
                target="_blank"
                rel="noopener noreferrer"
              >
                Environment Agency waste carrier register
              </a>
            </li>
            <li>
              <a
                className="underline decoration-white/30 underline-offset-4 hover:decoration-white"
                href="https://www.sepa.org.uk/regulations/waste/waste-carriers-and-brokers/"
                target="_blank"
                rel="noopener noreferrer"
              >
                SEPA waste carriers
              </a>
            </li>
            <li>
              <a
                className="underline decoration-white/30 underline-offset-4 hover:decoration-white"
                href="https://naturalresources.wales/permits-and-permissions/waste-carriers-brokers-and-dealers-public-register/?lang=en"
                target="_blank"
                rel="noopener noreferrer"
              >
                NRW waste carrier register
              </a>
            </li>
            <li>
              <a
                className="underline decoration-white/30 underline-offset-4 hover:decoration-white"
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
