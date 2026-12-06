export function Logo({ className = "h-9 w-9" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" className={className}>
      <rect width="32" height="32" rx="8" fill="#0b3f33" />
      <path
        d="M7 19.5c2.2-5.2 5.2-7.5 9-7.5s6.8 2.3 9 7.5"
        fill="none"
        stroke="#f3e2b2"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path d="M10 23h12" stroke="#e7f4ee" strokeWidth="2" strokeLinecap="round" />
      <circle cx="16" cy="11.5" r="1.5" fill="#e07a45" />
    </svg>
  );
}
