"use client";

import { useEffect, useState } from "react";
import { PayFeaturedButton } from "@/components/PayFeaturedButton";
import { FEATURED_FOUNDING_OFFER } from "@/lib/featured-offer";
import { slugify } from "@/lib/format";
import { formSubject, listingsEmail } from "@/lib/site";
import { submitWeb3Form } from "@/lib/web3forms";

type ListingName = {
  slug: string;
  name: string;
};

const freePoints = [
  "Listed in town, region and search results",
  "Shown in standard position, below featured listings",
  "Phone number, email and website stay hidden",
  "Homeowners request a quote through the directory",
];

const featuredPoints = [
  "Pinned above free listings in town, region and search results",
  "Featured & Verified badge on the card",
  "Direct phone number and website link",
  "Pay online, or send an enquiry if you have questions first",
  FEATURED_FOUNDING_OFFER,
];

export function FeaturedPlacement({ listings }: { listings: ListingName[] }) {
  const [businessName, setBusinessName] = useState("");
  const [slug, setSlug] = useState("");
  const [town, setTown] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState("");
  const [paid, setPaid] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const paidParam = params.get("paid") === "1";
    const installerParam = params.get("installer")?.trim() ?? "";
    const companyParam = params.get("company")?.trim() ?? "";
    const townParam = params.get("town")?.trim() ?? "";
    const requested = companyParam || installerParam;
    const match = requested
      ? listings.find((listing) => {
          const requestedSlug = slugify(requested);
          return (
            listing.slug === installerParam ||
            listing.slug === companyParam ||
            listing.slug === requestedSlug ||
            listing.name.toLowerCase() === requested.toLowerCase() ||
            slugify(listing.name) === requestedSlug
          );
        })
      : undefined;
    const handle = window.setTimeout(() => {
      if (paidParam) setPaid(true);
      if (townParam) setTown(townParam);
      if (!requested) return;
      if (!match) {
        setBusinessName(companyParam || requested);
        return;
      }
      setBusinessName(match.name);
      setSlug(match.slug);
    }, 0);
    return () => window.clearTimeout(handle);
  }, [listings]);

  return (
    <section className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 sm:py-16">
      <p className="text-sm font-bold tracking-wide text-gold uppercase">For specialists</p>
      <h1 className="mt-3 max-w-3xl font-serif text-4xl text-ink sm:text-5xl">
        Get featured placement
      </h1>
      <p className="mt-4 max-w-2xl text-lg leading-8 text-ink-soft">
        Every specialist can stay in UK Drain & Septic Finder for free. A featured listing is pinned
        above standard results and shows a phone number and website.
      </p>
      {paid ? (
        <p className="mt-4 max-w-2xl rounded-3xl bg-moss-soft px-5 py-4 text-base leading-7 text-ink">
          Thanks – we&apos;ll make your listing featured within 1 working day. Questions:{" "}
          <a className="font-semibold text-moss-deep" href={`mailto:${listingsEmail}`}>
            {listingsEmail}
          </a>
        </p>
      ) : null}
      <div className="mt-4 flex max-w-3xl flex-col gap-3 sm:flex-row sm:items-center">
        <p className="rounded-2xl border border-gold-line bg-gold-soft px-4 py-3 text-base font-semibold leading-7 text-ink">
          {FEATURED_FOUNDING_OFFER}
        </p>
        <PayFeaturedButton className="inline-flex min-h-12 shrink-0 items-center justify-center rounded-full bg-gold px-6 text-sm font-semibold text-white hover:bg-moss-deep" />
      </div>

      <div className="mt-8 grid gap-4 md:grid-cols-2">
        <article className="rounded-3xl border border-line bg-white p-5">
          <p className="text-xs font-bold tracking-wide text-ink-soft uppercase">Free listing</p>
          <h2 className="mt-2 font-serif text-2xl text-ink">How a standard listing looks</h2>
          <ul className="mt-4 space-y-2 text-sm leading-6 text-ink-soft">
            {freePoints.map((point) => (
              <li key={point}>{point}</li>
            ))}
          </ul>
        </article>
        <article className="rounded-3xl border border-gold-line bg-gold-soft/40 p-5">
          <p className="text-xs font-bold tracking-wide text-gold uppercase">Featured listing</p>
          <h2 className="mt-2 font-serif text-2xl text-ink">How a featured listing looks</h2>
          <ul className="mt-4 space-y-2 text-sm leading-6 text-ink">
            {featuredPoints.map((point) => (
              <li key={point}>{point}</li>
            ))}
          </ul>
        </article>
      </div>

      {status === "sent" ? (
        <p className="mt-8 rounded-3xl bg-moss-soft px-5 py-6 text-ink">
          Thanks. The featured-placement enquiry
          {businessName ? ` for ${businessName}` : ""} is in our inbox. We will reply to the email
          address you entered.
        </p>
      ) : (
        <form
          className="mt-8 max-w-xl space-y-3"
          id="featured-enquiry"
          onSubmit={async (event) => {
            event.preventDefault();
            const data = new FormData(event.currentTarget);
            const name = String(data.get("name") ?? "").trim();
            const email = String(data.get("email") ?? "").trim();
            const phone = String(data.get("phone") ?? "").trim();
            const company = String(data.get("company") ?? "").trim();
            const place = String(data.get("town") ?? "").trim();
            const notes = String(data.get("notes") ?? "").trim();
            setError("");
            setStatus("sending");
            try {
              await submitWeb3Form({
                subject: formSubject(`Featured listing enquiry: ${company || "unnamed specialist"}`),
                from_name: name,
                name,
                email,
                phone,
                company,
                listing_slug: slug,
                town: place || "Not given",
                notes: notes || "None",
                message: [
                  `${name} asked about featured placement.`,
                  `Company: ${company || "Not given"}`,
                  `Town: ${place || "Not given"}`,
                  `Email: ${email}`,
                  `Phone: ${phone || "Not given"}`,
                  `Listing: ${slug || "Not matched"}`,
                  `Note: ${notes || "None"}`,
                ].join("\n"),
              });
              setStatus("sent");
            } catch (caught) {
              setStatus("idle");
              setError(
                caught instanceof Error
                  ? caught.message
                  : `The enquiry could not be sent. Email ${listingsEmail} instead.`,
              );
            }
          }}
        >
          <p className="text-base font-semibold text-ink">Questions first? Send an enquiry</p>
          <label className="block text-sm font-semibold text-ink" htmlFor="featured-business">
            Business name
            <input
              id="featured-business"
              name="company"
              value={businessName}
              onChange={(event) => setBusinessName(event.target.value)}
              required
              className="mt-1 w-full rounded-2xl border border-line bg-white px-3 py-3 text-base text-ink outline-none focus:border-moss"
            />
          </label>
          <label className="block text-sm font-semibold text-ink">
            Town
            <input
              name="town"
              value={town}
              onChange={(event) => setTown(event.target.value)}
              className="mt-1 w-full rounded-2xl border border-line bg-white px-3 py-3 text-base text-ink outline-none focus:border-moss"
            />
          </label>
          <label className="block text-sm font-semibold text-ink">
            Your name
            <input name="name" required autoComplete="name" className="mt-1 w-full rounded-2xl border border-line bg-white px-3 py-3 text-base text-ink outline-none focus:border-moss" />
          </label>
          <label className="block text-sm font-semibold text-ink">
            Work email
            <input name="email" type="email" required autoComplete="email" className="mt-1 w-full rounded-2xl border border-line bg-white px-3 py-3 text-base text-ink outline-none focus:border-moss" />
          </label>
          <label className="block text-sm font-semibold text-ink">
            Phone
            <input name="phone" type="tel" autoComplete="tel" className="mt-1 w-full rounded-2xl border border-line bg-white px-3 py-3 text-base text-ink outline-none focus:border-moss" />
          </label>
          <label className="block text-sm font-semibold text-ink">
            Note
            <textarea name="notes" rows={4} className="mt-1 w-full rounded-2xl border border-line bg-white px-3 py-3 text-base text-ink outline-none focus:border-moss" />
          </label>
          {error ? <p className="text-sm font-semibold text-copper">{error}</p> : null}
          <button
            type="submit"
            disabled={status === "sending"}
            className="inline-flex min-h-12 items-center justify-center rounded-full bg-moss px-5 text-sm font-semibold text-white hover:bg-moss-deep disabled:opacity-60"
          >
            {status === "sending" ? "Sending…" : "Send featured placement enquiry"}
          </button>
          <p className="text-sm text-ink-soft">
            Or email <a className="font-semibold text-moss-deep" href={`mailto:${listingsEmail}`}>{listingsEmail}</a>.
          </p>
        </form>
      )}
    </section>
  );
}
