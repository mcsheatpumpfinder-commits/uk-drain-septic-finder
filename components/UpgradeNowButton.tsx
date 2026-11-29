import { featuredPriceLabel, stripePaymentLink } from "@/lib/site";

export function UpgradeNowButton({ className }: { className?: string }) {
  return (
    <a
      href={stripePaymentLink}
      target="_blank"
      rel="noopener noreferrer"
      className={
        className ??
        "inline-flex min-h-12 items-center justify-center rounded-full bg-gold px-6 text-sm font-semibold text-white hover:bg-navy"
      }
    >
      Upgrade Now ({featuredPriceLabel})
    </a>
  );
}
