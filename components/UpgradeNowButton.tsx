import Link from "next/link";

export function UpgradeNowButton({ className, slug }: { className?: string; slug?: string }) {
  const href = slug
    ? `/featured-placement?installer=${encodeURIComponent(slug)}`
    : "/featured-placement";
  return (
    <Link
      href={href}
      className={
        className ??
        "inline-flex min-h-12 items-center justify-center rounded-full bg-gold px-6 text-sm font-semibold text-white hover:bg-moss-deep"
      }
    >
      Request featured placement
    </Link>
  );
}
