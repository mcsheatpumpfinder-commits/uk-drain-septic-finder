import { FEATURED_PAY_LABEL, FEATURED_PAYMENT_URL } from "@/lib/featured-offer";

export function PayFeaturedButton({ className }: { className?: string }) {
  return (
    <a
      href={FEATURED_PAYMENT_URL}
      target="_blank"
      rel="noopener noreferrer"
      className={
        className ??
        "inline-flex min-h-12 items-center justify-center rounded-full bg-gold px-6 text-sm font-semibold text-white hover:bg-moss-deep"
      }
    >
      {FEATURED_PAY_LABEL}
    </a>
  );
}
