import type { ReactNode } from "react";

export function HomeownerGuide({ place }: { place: string }) {
  return (
    <section id="homeowner-guide" className="scroll-mt-20 rounded-3xl bg-navy px-5 py-8 text-white sm:px-8 sm:py-10">
      <p className="text-sm font-semibold tracking-[0.14em] text-emerald-soft uppercase">Homeowner guide</p>
      <h2 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">What to know before you book a specialist in {place}</h2>
      <div className="mt-8 grid gap-6 lg:grid-cols-3">
        <GuideBlock title="Blocked drains and 24/7 callout">
          <p>
            A slow gulley, a gurgling toilet or sewage in the garden is usually a drainage job, not a reason to wait for a
            routine visit. Companies marked <strong className="font-semibold text-white">24/7 Emergency Callout</strong> advertise
            round-the-clock cover. Ask whether the quoted price includes jetting, a CCTV survey, or only a callout visit.
          </p>
          <p>Get the price and the scope in writing before work starts, especially at night or at a weekend.</p>
        </GuideBlock>
        <GuideBlock title="Septic emptying and waste carriers">
          <p>
            Sludge from a septic tank, cesspool or treatment plant is controlled waste. It should be taken away by a registered
            carrier: the Environment Agency in England, SEPA in Scotland, or NRW in Wales. Many household tanks are emptied every
            one to three years, depending on the tank and how many people use it.
          </p>
          <p>
            Where a listing shows <strong className="font-semibold text-white">EA / SEPA / NRW Licensed</strong>, the directory has a
            carrier number for that company. Check the public register before you book a tanker.
          </p>
        </GuideBlock>
        <GuideBlock title="General Binding Rules">
          <p>
            In England, most small domestic sewage discharges have to meet the Environment Agency General Binding Rules. Since 1
            January 2020 a septic tank must not discharge straight into a ditch, stream or other surface water. The usual routes
            are a drainage field to ground, or a small sewage treatment plant that meets the rules.
          </p>
          <p>Scotland and Wales have their own rules through SEPA and NRW. A specialist can survey the tank, but the legal duty stays with the owner.</p>
          <p>
            <a
              href="https://www.gov.uk/guidance/general-binding-rules-small-sewage-discharge-to-the-ground"
              className="font-semibold text-emerald-soft underline decoration-emerald-soft/40 underline-offset-4"
              target="_blank"
              rel="noopener noreferrer"
            >
              Read the General Binding Rules on GOV.UK
            </a>
          </p>
        </GuideBlock>
      </div>
    </section>
  );
}

function GuideBlock({ title, children }: { title: string; children: ReactNode }) {
  return (
    <article className="space-y-3 text-sm leading-6 text-white/85">
      <h3 className="text-2xl font-semibold text-white">{title}</h3>
      {children}
    </article>
  );
}
