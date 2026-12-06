import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Emergency unblocking, CCTV surveys and septic emptying",
  description:
    "Choose between emergency unblocking, CCTV drain surveys, septic tank emptying, sewage treatment plants and 24/7 emergency callout.",
  alternates: { canonical: "/services" },
};

const services = [
  {
    title: "Emergency Unblocking",
    body: "Blocked toilets, sinks, gullies and sewers. Jetting clears the line. Ask if the price of the visit includes a return if the blockage comes back.",
    href: "/",
  },
  {
    title: "CCTV Drain Surveys",
    body: "A camera survey shows cracks, roots and collapsed pipes before anyone digs. Useful when a blockage keeps returning.",
    href: "/",
  },
  {
    title: "Septic Tank Emptying",
    body: "A licensed tanker empties the tank and takes the waste to a permitted site. Check the EA, SEPA or NRW carrier number first.",
    href: "/",
  },
  {
    title: "Sewage Treatment Plants",
    body: "Treatment plants need servicing as well as emptying. In England, ask whether the discharge can meet the General Binding Rules.",
    href: "/binding-rules",
  },
  {
    title: "24/7 Emergency Callout",
    body: "Use this when sewage is backing up now. The homepage count is the live number of listed firms that say they offer round-the-clock callout.",
    href: "/#installers",
  },
];

export default function ServicesPage() {
  return (
    <article className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6 sm:py-16">
      <p className="text-sm font-semibold tracking-[0.16em] text-moss uppercase">Services</p>
      <h1 className="mt-3 font-serif text-4xl text-ink sm:text-5xl">Which specialist do I need?</h1>
      <p className="mt-4 text-lg leading-8 text-ink-soft">
        Match the job, then search the directory. Quotes are free to request. The directory does not
        take a booking fee.
      </p>
      <div className="mt-8 space-y-4">
        {services.map((service) => (
          <section key={service.title} className="rounded-3xl border border-line bg-white p-5">
            <h2 className="font-serif text-2xl text-ink">{service.title}</h2>
            <p className="mt-2 text-sm leading-6 text-ink-soft">{service.body}</p>
            <Link href={service.href} className="mt-3 inline-flex min-h-11 items-center text-sm font-semibold text-moss-deep hover:underline">
              Search specialists →
            </Link>
          </section>
        ))}
      </div>
    </article>
  );
}
