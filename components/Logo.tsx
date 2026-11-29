export function Logo({ className = "h-9 w-9" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" className={className}>
      <rect width="32" height="32" rx="8" fill="#0f2744" />
      <path
        d="M8 9v8.5a8 8 0 0 0 16 0V9"
        fill="none"
        stroke="#6ee7b7"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path d="M8 13h16" stroke="#dbeafe" strokeWidth="1.6" strokeLinecap="round" />
      <circle cx="16" cy="23.2" r="1.3" fill="#34d399" />
    </svg>
  );
}
