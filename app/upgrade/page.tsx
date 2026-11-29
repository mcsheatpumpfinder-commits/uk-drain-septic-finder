import type { Metadata } from "next";
import { UpgradeNowButton } from "@/components/UpgradeNowButton";
import { featuredPriceLabel } from "@/lib/site";

export const metadata: Metadata = {
  title: "Featured & Verified Top Placement",
  description:
    "Featured & Verified Top Placement is £49 a month. Two spots in each town or city, with a gold badge and cancel anytime.",
  alternates: { canonical: "/upgrade" },
};

const benefits = [
  {
    title: "Pinned to the top",
    body: "Your listing stays above the alphabetical specialists on the town, city and region pages where you appear.",
  },
  {
    title: "Gold Featured & Verified badge",
    body: "A gold badge marks the listing so households can see it before they read the standard results.",
  },
  {
    title: "Two spots per town or city",
    body: "Each town or city has two Featured & Verified places, so the top of the page stays limited.",
  },
  {
    title: "Cancel anytime",
    body: "The placement is £49 a month. Stop when you want and the listing returns to the standard alphabetical order.",
  },
];

export default function UpgradePage() {
  return (
    <div className="hero-wash">
      <div className="mx-auto w-full max-w-3xl px-4 py-12 sm:px-6 sm:py-16">
        <p className="text-sm font-bold tracking-wide text-gold uppercase">For specialists</p>
        <h1 className="mt-3 text-4xl font-semibold leading-tight tracking-tight text-ink sm:text-5xl">
          Featured &amp; Verified Top Placement ({featuredPriceLabel})
        </h1>
        <p className="mt-4 max-w-2xl text-lg leading-8 text-ink-soft">
          Two spots in each town or city. Your company is pinned to the top of those pages, with a gold badge. Cancel anytime.
        </p>
        <ul className="mt-8 space-y-3">
          {benefits.map((benefit) => (
            <li key={benefit.title} className="rounded-3xl border border-gold-line bg-paper-2 px-5 py-4">
              <p className="font-semibold text-ink">{benefit.title}</p>
              <p className="mt-1 text-sm leading-6 text-ink-soft">{benefit.body}</p>
            </li>
          ))}
        </ul>
        <div className="mt-8">
          <UpgradeNowButton className="inline-flex min-h-12 w-full items-center justify-center rounded-full bg-gold px-6 text-sm font-semibold text-white hover:bg-navy sm:w-auto" />
        </div>
        <p className="mt-4 max-w-2xl text-sm leading-6 text-ink-soft">
          Standard listings stay free and are shown in alphabetical order beneath the featured spots. Payment opens in Stripe.
        </p>
        <div className="mt-8 rounded-3xl border border-line bg-paper-2 px-5 py-5">
          <h2 className="text-2xl font-semibold text-ink">Ready to take a spot?</h2>
          <p className="mt-2 text-sm leading-6 text-ink-soft">
            Checkout is {featuredPriceLabel}, with two places available in each town or city. You can cancel anytime.
          </p>
          <div className="mt-4">
            <UpgradeNowButton className="inline-flex min-h-12 w-full items-center justify-center rounded-full bg-gold px-6 text-sm font-semibold text-white hover:bg-navy sm:w-auto" />
          </div>
        </div>
      </div>
    </div>
  );
}
