import Link from "next/link";
import type { Area, RegionGroup } from "@/lib/types";

export function AreaIndex({ groups, otherAreas }: { groups: RegionGroup[]; otherAreas: Area[] }) {
  const widerAreas = otherAreas.filter((area) => area.kind === "region");
  const coveredTowns = otherAreas.filter((area) => area.kind === "town");

  return (
    <section id="areas" className="scroll-mt-20 border-t border-line bg-paper-2">
      <div className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
        <h2 className="text-3xl font-semibold tracking-tight text-ink sm:text-4xl">Browse by region and town</h2>
        <p className="mt-3 max-w-2xl text-ink-soft">
          Every area below is generated from the specialist listings, with a page for each town, city, county and region.
        </p>

        <div className="mt-8 grid gap-4 md:grid-cols-2">
          {groups.map((group) => (
            <article key={group.region.slug} className="rounded-3xl border border-line bg-paper p-5">
              <div className="flex items-baseline justify-between gap-3">
                <h3 className="text-2xl font-semibold text-ink">
                  <Link href={`/location/${group.region.slug}`} className="hover:text-emerald-deep">
                    {group.region.name}
                  </Link>
                </h3>
                <p className="text-sm font-semibold text-ink-soft">{countLabel(group.region.count)}</p>
              </div>
              {group.towns.length > 0 ? (
                <ul className="mt-4 flex flex-wrap gap-2">
                  {group.towns.map((town) => (
                    <li key={town.slug}>
                      <Link
                        href={`/location/${town.slug}`}
                        className="inline-flex min-h-11 items-center rounded-full bg-white px-3 text-sm font-semibold text-navy ring-1 ring-line hover:ring-emerald"
                      >
                        {town.name}
                        <span className="ml-2 text-ink-soft"> {town.count}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-3 text-sm text-ink-soft">Open the region page to see who covers it.</p>
              )}
            </article>
          ))}
        </div>

        {widerAreas.length > 0 ? (
          <div className="mt-10">
            <h3 className="text-2xl font-semibold text-ink">Counties</h3>
            <ul className="mt-4 flex flex-wrap gap-2">
              {widerAreas.map((area) => (
                <li key={area.slug}>
                  <AreaChip area={area} />
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        {coveredTowns.length > 0 ? (
          <div className="mt-10">
            <h3 className="text-2xl font-semibold text-ink">More towns</h3>
            <ul className="mt-4 flex flex-wrap gap-2">
              {coveredTowns.map((area) => (
                <li key={area.slug}>
                  <AreaChip area={area} />
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        <div className="mt-12 grid gap-4 md:grid-cols-3">
          <Fact
            title="24/7 callout"
            body="A blocked drain or a sewage backup is often a same-day job. Listings marked 24/7 Emergency Callout advertise round-the-clock cover. Ask what the callout includes before you agree a fee."
          />
          <Fact
            title="Licensed carriers"
            body="Septic and treatment-plant sludge is controlled waste. England uses Environment Agency carriers, Scotland uses SEPA and Wales uses NRW. The licence badge is shown where a carrier number is listed."
          />
          <Fact
            title="General Binding Rules"
            body="In England, most small sewage discharges have to meet the Environment Agency General Binding Rules. A septic tank must not discharge straight into a ditch or stream. Rules differ in Scotland and Wales."
          />
        </div>
      </div>
    </section>
  );
}

function countLabel(count: number): string {
  return count === 1 ? "1 specialist" : `${count} specialists`;
}

function AreaChip({ area }: { area: Area }) {
  return (
    <Link
      href={`/location/${area.slug}`}
      className="inline-flex min-h-11 items-center rounded-full border border-line bg-white px-3 text-sm font-semibold text-ink hover:border-emerald hover:text-emerald-deep"
    >
      {area.name}
      <span className="ml-2 text-ink-soft"> {area.count}</span>
    </Link>
  );
}

function Fact({ title, body }: { title: string; body: string }) {
  return (
    <article className="rounded-3xl bg-navy p-5 text-white">
      <h3 className="text-2xl font-semibold text-emerald-soft">{title}</h3>
      <p className="mt-2 text-sm leading-6 text-white/80">{body}</p>
    </article>
  );
}
