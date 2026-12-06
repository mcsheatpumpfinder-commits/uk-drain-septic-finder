import type { Metadata } from "next";
import Link from "next/link";
import { siteName } from "@/lib/site";

export const metadata: Metadata = {
  title: "General Binding Rules",
  description:
    "A plain-English guide to the General Binding Rules for small sewage discharges in England, and when to ask a licensed septic or treatment plant specialist.",
  alternates: { canonical: "/binding-rules" },
};

const rules = [
  {
    title: "England",
    body: "Some small sewage discharges to the ground can meet the General Binding Rules instead of needing an environmental permit. The tank, the discharge point and the daily volume all matter.",
  },
  {
    title: "Scotland and Wales",
    body: "SEPA and Natural Resources Wales run their own rules. Do not assume an English General Binding Rules discharge is accepted there. Ask a local specialist and check the relevant register.",
  },
  {
    title: "What to ask",
    body: "Ask whether the system is a septic tank or a sewage treatment plant, where it discharges, and whether the tanker that empties it holds an EA, SEPA or NRW carrier licence.",
  },
];

export default function BindingRulesPage() {
  return (
    <article className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6 sm:py-16">
      <p className="text-sm font-semibold tracking-[0.16em] text-moss uppercase">{siteName}</p>
      <h1 className="mt-3 font-serif text-4xl text-ink sm:text-5xl">General Binding Rules</h1>
      <p className="mt-4 text-lg leading-8 text-ink-soft">
        This page explains the idea. It is not a permit decision. A sewage treatment or septic specialist
        should look at the tank before anyone relies on the rules.
      </p>
      <div className="mt-8 space-y-4">
        {rules.map((rule) => (
          <section key={rule.title} className="rounded-3xl border border-line bg-white p-5">
            <h2 className="font-serif text-2xl text-ink">{rule.title}</h2>
            <p className="mt-2 text-sm leading-6 text-ink-soft">{rule.body}</p>
          </section>
        ))}
      </div>
      <p className="mt-6 text-sm leading-6 text-ink-soft">
        The official text is on{" "}
        <a
          className="font-semibold text-moss-deep underline"
          href="https://www.gov.uk/guidance/general-binding-rules-small-sewage-discharge-to-the-ground"
          target="_blank"
          rel="noopener noreferrer"
        >
          GOV.UK
        </a>
        . When you are ready, search specialists who list sewage treatment plants.
      </p>
      <Link
        href="/?service=treatment"
        className="mt-6 inline-flex min-h-12 items-center rounded-full bg-moss px-5 text-sm font-semibold text-white hover:bg-moss-deep"
      >
        Find sewage treatment specialists
      </Link>
    </article>
  );
}
