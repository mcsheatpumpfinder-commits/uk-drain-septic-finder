import type { ReactNode } from "react";

export function HomeownerGuide({ place }: { place: string }) {
  return (
    <section id="homeowner-guide" className="scroll-mt-20 rounded-3xl bg-moss-deep px-5 py-8 text-white sm:px-8 sm:py-10">
      <p className="text-sm font-semibold tracking-[0.14em] text-gold-soft uppercase">
        Homeowner guide
      </p>
      <h2 className="mt-2 font-serif text-3xl sm:text-4xl">
        What to know before you book a specialist in {place}
      </h2>
      <div className="mt-8 grid gap-6 lg:grid-cols-3">
        <GuideBlock title="Emergency unblocking and CCTV">
          <p>
            A blocked drain, toilet or gulley is usually an unblocking and jetting job. Ask for a CCTV
            drain survey when the blockage keeps returning, or before you agree to a repair or reline.
          </p>
          <p>
            If water is backing up into the house, use the 24/7 emergency callout filter and say so in
            the quote request.
          </p>
        </GuideBlock>
        <GuideBlock title="Septic tanks and treatment plants">
          <p>
            Septic tank emptying and sewage treatment plant servicing are separate from a simple drain
            unblock. Ask what the visit includes, where the waste is taken, and whether the tanker is
            licensed to carry it.
          </p>
          <p>
            In England, some small discharges to ground can meet the General Binding Rules. A specialist
            should confirm that before anyone alters the tank or the outlet.
          </p>
        </GuideBlock>
        <GuideBlock title="EA, SEPA and NRW licences">
          <p>
            Waste from a septic tank or cesspool is controlled waste. The directory shows an Environment
            Agency, SEPA or NRW carrier licence when one was supplied with the listing. Check the number
            on the official register before you book.
          </p>
          <p>
            <a
              href="https://www.gov.uk/guidance/general-binding-rules-small-sewage-discharge-to-the-ground"
              className="font-semibold text-gold-soft underline decoration-gold-soft/40 underline-offset-4"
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
    <article>
      <h3 className="font-serif text-2xl">{title}</h3>
      <div className="mt-3 space-y-3 text-sm leading-6 text-white/85">{children}</div>
    </article>
  );
}
