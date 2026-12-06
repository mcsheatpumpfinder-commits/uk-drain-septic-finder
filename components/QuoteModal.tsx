"use client";

import { useState, type ReactNode } from "react";
import { mergeQuotePrefill, rememberQuoteContext } from "@/lib/quote-session";
import { formSubject, homeownerEmail } from "@/lib/site";
import { quoteDetailRows, type QuoteInstallerOption, type QuotePrefill } from "@/lib/quotes";
import { submitWeb3Form } from "@/lib/web3forms";
import { Modal } from "./Modal";

const fieldClass =
  "mt-1 w-full rounded-2xl border border-line bg-white px-3 py-3 text-base text-ink outline-none focus:border-moss focus:ring-2 focus:ring-moss/20";

const propertyOptions = [
  "Detached",
  "Semi-Detached",
  "Terraced",
  "Bungalow",
  "Flat/Self-Build",
  "House",
  "Other",
];

const trustLine =
  "Zero call-centre spam: your enquiry goes only to the specialist or specialists you selected, and is never sold to third-party brokers.";

export function QuoteModal({
  prefill,
  installers = [],
  onClose,
}: {
  prefill: QuotePrefill;
  installers?: QuoteInstallerOption[];
  onClose: () => void;
}) {
  const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState("");
  const [selected, setSelected] = useState<string[]>(() => initialSelection(installers, prefill));
  const details = quoteDetailRows(prefill).filter(
    (row) => installers.length === 0 || (row.label !== "Specialist" && row.label !== "Specialists"),
  );
  const propertyChoices =
    prefill.property && !propertyOptions.includes(prefill.property)
      ? [prefill.property, ...propertyOptions]
      : propertyOptions;
  const propertyDefault = prefill.property ?? "House";
  const place = prefill.town || prefill.postcode || "your area";
  const chosen = installers.filter((installer) => selected.includes(installer.slug));
  const chosenNames = chosen.map((installer) => installer.name).join(", ");
  const company = chosenNames || prefill.company?.trim() || "";

  function toggleInstaller(slug: string) {
    setSelected((current) => {
      if (current.includes(slug)) return current.filter((item) => item !== slug);
      if (current.length >= 3) return current;
      return [...current, slug];
    });
  }

  return (
    <Modal
      title="Request a free quote"
      onClose={onClose}
      footer={
        status === "sent" ? null : (
          <>
            <p className="text-sm leading-5 font-semibold text-ink">{trustLine}</p>
            {error ? <p className="mt-2 text-sm font-semibold text-copper">{error}</p> : null}
            <button
              type="submit"
              form="quote-form"
              disabled={status === "sending"}
              className="mt-3 inline-flex min-h-12 w-full items-center justify-center rounded-full bg-copper text-sm font-semibold text-white hover:bg-copper-deep disabled:opacity-60"
            >
              {status === "sending" ? "Sending…" : "Submit quote request"}
            </button>
          </>
        )
      }
    >
      {status === "sent" ? (
        <div className="space-y-3 rounded-2xl bg-moss-soft px-4 py-5">
          <p className="font-serif text-2xl text-moss-deep">Your quote request has been sent.</p>
          <p className="text-sm leading-6 text-ink">
            Thanks. The request for {company ? `${company} in ${place}` : place} is in our inbox,
            and we can reply to the email address you entered.
          </p>
        </div>
      ) : (
        <form
          id="quote-form"
          className="space-y-3"
          onSubmit={async (event) => {
            event.preventDefault();
            const form = event.currentTarget;
            const data = new FormData(form);
            const name = value(data, "name");
            const email = value(data, "email");
            const phone = value(data, "phone") || "Not given";
            const postcode = value(data, "postcode");
            const property = value(data, "home");
            const notes = value(data, "notes");
            const installerLabel = company || "Not given";
            setError("");
            setStatus("sending");
            try {
              await submitWeb3Form({
                subject: formSubject(
                  company
                    ? `Free quote request: ${company} (${place})`
                    : `Free quote request: ${place} (${postcode || "no postcode"})`,
                ),
                from_name: name,
                name,
                email,
                phone,
                postcode,
                property_type: property,
                company: installerLabel,
                specialist: installerLabel,
                town: prefill.town || "Not given",
                service: prefill.heating || "Not given",
                nation: prefill.nation || "Not given",
                property_status: prefill.propertyStatus || "Not given",
                selected_specialists: installerLabel,
                page: window.location.href,
                notes: notes || "None",
                message: [
                  `${name} asked for a free quote from a drain or septic specialist.`,
                  `Specialist: ${installerLabel}`,
                  `Town: ${prefill.town || "Not given"}`,
                  `Postcode: ${postcode}`,
                  `Country: ${prefill.nation || "Not given"}`,
                  `Property: ${property}`,
                  `Service: ${prefill.heating || "Not given"}`,
                  `Phone: ${phone}`,
                  `Email: ${email}`,
                  `Page: ${window.location.href}`,
                  `Notes: ${notes || "None"}`,
                ].join("\n"),
              });
              setStatus("sent");
            } catch (caught) {
              setStatus("idle");
              setError(
                caught instanceof Error
                  ? caught.message
                  : `The request could not be sent. Email ${homeownerEmail} instead.`,
              );
            }
          }}
        >
          <p className="text-sm leading-6 text-ink-soft">
            {company
              ? `Tell us about the job. This sends your details to our inbox for ${company}${prefill.town ? ` in ${prefill.town}` : ""}.`
              : `Tell us about the job. This sends your details to our inbox so we can help you reach specialists covering ${place}.`}
          </p>
          {installers.length > 0 ? (
            <fieldset>
              <legend className="text-sm font-semibold text-ink">
                Choose up to 3 local specialists
              </legend>
              <p className="mt-1 text-sm text-ink-soft">
                {selected.length} of 3 selected.
                {selected.length >= 3 ? " Untick one to choose a different specialist." : ""}
              </p>
              <ul className="mt-2 max-h-52 space-y-2 overflow-y-auto overscroll-contain pr-1">
                {installers.map((installer) => {
                  const checked = selected.includes(installer.slug);
                  const disabled = !checked && selected.length >= 3;
                  return (
                    <li key={installer.slug}>
                      <label
                        className={
                          disabled
                            ? "flex items-start gap-3 rounded-2xl border border-line bg-white px-3 py-2 opacity-60"
                            : "flex items-start gap-3 rounded-2xl border border-line bg-white px-3 py-2"
                        }
                      >
                        <input
                          type="checkbox"
                          className="mt-1 h-4 w-4 accent-moss"
                          checked={checked}
                          disabled={disabled}
                          onChange={() => toggleInstaller(installer.slug)}
                        />
                        <span>
                          <span className="block text-sm font-semibold text-ink">{installer.name}</span>
                          {installer.place ? (
                            <span className="mt-0.5 block text-xs text-ink-soft">{installer.place}</span>
                          ) : null}
                        </span>
                      </label>
                    </li>
                  );
                })}
              </ul>
            </fieldset>
          ) : null}
          {details.length > 0 ? (
            <dl className="grid gap-2 rounded-2xl bg-moss-soft px-4 py-3 text-sm sm:grid-cols-2">
              {details.map((row) => (
                <div key={row.label}>
                  <dt className="font-semibold text-moss-deep">{row.label}</dt>
                  <dd className="text-ink">{row.value}</dd>
                </div>
              ))}
            </dl>
          ) : null}
          <Field label="Your name" name="name" autoComplete="name" />
          <Field label="Email" name="email" type="email" autoComplete="email" />
          <Field
            label="Phone number (optional — for SMS or a callback)"
            name="phone"
            type="tel"
            autoComplete="tel"
            required={false}
          />
          <Field
            label="Postcode"
            name="postcode"
            autoComplete="postal-code"
            defaultValue={prefill.postcode ?? ""}
          />
          <label className="block text-sm font-semibold text-ink">
            Property
            <select name="home" className={fieldClass} defaultValue={propertyDefault}>
              {propertyChoices.map((option) => (
                <option key={option}>{option}</option>
              ))}
            </select>
          </label>
          <label className="block text-sm font-semibold text-ink">
            Anything the specialist should know
            <textarea name="notes" rows={4} className={fieldClass} defaultValue={prefill.notes ?? ""} />
          </label>
        </form>
      )}
    </Modal>
  );
}

function initialSelection(options: QuoteInstallerOption[], prefill: QuotePrefill): string[] {
  const wanted = new Set(
    [prefill.company, ...(prefill.selectedInstallers?.split(",") ?? [])]
      .map((item) => item?.trim().toLowerCase())
      .filter((item): item is string => Boolean(item)),
  );
  return options
    .filter((option) => wanted.has(option.name.trim().toLowerCase()))
    .slice(0, 3)
    .map((option) => option.slug);
}

function Field({
  label,
  name,
  type = "text",
  autoComplete,
  defaultValue,
  required = true,
}: {
  label: string;
  name: string;
  type?: string;
  autoComplete?: string;
  defaultValue?: string;
  required?: boolean;
}) {
  return (
    <label className="block text-sm font-semibold text-ink">
      {label}
      <input
        name={name}
        type={type}
        autoComplete={autoComplete}
        required={required}
        defaultValue={defaultValue}
        className={fieldClass}
      />
    </label>
  );
}

function value(data: FormData, key: string): string {
  const field = data.get(key);
  return typeof field === "string" ? field.trim() : "";
}

export function QuoteButton({
  prefill,
  installers,
  className,
  children,
  disabled = false,
}: {
  prefill: QuotePrefill;
  installers?: QuoteInstallerOption[];
  className?: string;
  children?: ReactNode;
  disabled?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [resolved, setResolved] = useState<QuotePrefill>(prefill);

  return (
    <>
      <button
        type="button"
        disabled={disabled}
        onClick={() => {
          const merged = mergeQuotePrefill(prefill);
          rememberQuoteContext(merged);
          setResolved(merged);
          setOpen(true);
        }}
        className={
          className ??
          "inline-flex min-h-12 items-center justify-center rounded-full bg-copper px-5 text-sm font-semibold text-white hover:bg-copper-deep"
        }
      >
        {children ?? "Request a free quote"}
      </button>
      {open ? (
        <QuoteModal prefill={resolved} installers={installers} onClose={() => setOpen(false)} />
      ) : null}
    </>
  );
}
