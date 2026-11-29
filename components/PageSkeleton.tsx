export function PageSkeleton() {
  return (
    <div className="mx-auto w-full max-w-6xl animate-pulse px-4 py-10 sm:px-6">
      <div className="h-4 w-40 rounded-full bg-line" />
      <div className="mt-6 h-10 w-3/4 max-w-xl rounded-2xl bg-line" />
      <div className="mt-4 h-4 w-1/2 max-w-sm rounded-full bg-line" />
      <div className="mt-8 grid gap-4 md:grid-cols-2">
        <div className="h-48 rounded-3xl bg-line/80" />
        <div className="h-48 rounded-3xl bg-line/80" />
      </div>
    </div>
  );
}
