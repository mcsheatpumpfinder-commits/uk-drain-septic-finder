import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col items-start px-4 py-20 sm:px-6">
      <p className="text-sm font-semibold tracking-[0.14em] text-moss uppercase">404</p>
      <h1 className="mt-3 font-serif text-4xl text-ink sm:text-5xl">That page is not in the directory.</h1>
      <p className="mt-4 text-lg text-ink-soft">
        The town or specialist may have been renamed. Search from the homepage instead.
      </p>
      <Link
        href="/"
        className="mt-6 inline-flex min-h-12 items-center rounded-full bg-moss px-5 font-semibold text-white"
      >
        Back to search
      </Link>
    </div>
  );
}
