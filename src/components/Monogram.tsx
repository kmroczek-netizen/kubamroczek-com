// "KM" monogram: wide letters inside a square with small corner ticks.
export function Monogram({ className = "size-8" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden focusable={false}>
      <rect x="2.5" y="2.5" width="27" height="27" fill="none" stroke="currentColor" strokeWidth="1.25" />
      {/* corner ticks */}
      <path
        d="M0 2.5h2.5M2.5 0v2.5M32 2.5h-2.5M29.5 0v2.5M0 29.5h2.5M2.5 32v-2.5M32 29.5h-2.5M29.5 32v-2.5"
        stroke="currentColor"
        strokeWidth="1"
      />
      {/* K */}
      <path d="M7 10v12M7 16.5 12.6 10M9.2 14l3.6 8" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="square" />
      {/* M */}
      <path d="M15.6 22V10l4 7.2 4-7.2v12" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="square" strokeLinejoin="miter" />
    </svg>
  );
}
