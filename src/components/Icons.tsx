// 1.5px-stroke line icons drawn to match the site's hairlines.
type P = { className?: string };
const base = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.5,
  strokeLinecap: "square" as const,
  strokeLinejoin: "miter" as const,
  "aria-hidden": true,
  focusable: false,
};

export const DownloadIcon = ({ className = "size-4" }: P) => (
  <svg viewBox="0 0 16 16" className={className} {...base}>
    <path d="M8 2v8.5M4.5 7 8 10.5 11.5 7M2.5 13.5h11" />
  </svg>
);

export const ArrowRightIcon = ({ className = "size-4" }: P) => (
  <svg viewBox="0 0 16 16" className={className} {...base}>
    <path d="M2.5 8h10M9 4.5 12.5 8 9 11.5" />
  </svg>
);

export const ArrowLeftIcon = ({ className = "size-4" }: P) => (
  <svg viewBox="0 0 16 16" className={className} {...base}>
    <path d="M13.5 8h-10M7 4.5 3.5 8 7 11.5" />
  </svg>
);

export const ExternalIcon = ({ className = "size-3.5" }: P) => (
  <svg viewBox="0 0 16 16" className={className} {...base}>
    <path d="M5 11 11.5 4.5M6 4.5h5.5V10" />
  </svg>
);

export const CopyIcon = ({ className = "size-4" }: P) => (
  <svg viewBox="0 0 16 16" className={className} {...base}>
    <path d="M5.5 5.5h8v8h-8zM10.5 5.5v-3h-8v8h3" />
  </svg>
);

export const MenuIcon = ({ className = "size-5" }: P) => (
  <svg viewBox="0 0 20 20" className={className} {...base}>
    <path d="M3 6h14M3 10h14M3 14h14" />
  </svg>
);

export const CloseIcon = ({ className = "size-5" }: P) => (
  <svg viewBox="0 0 20 20" className={className} {...base}>
    <path d="M4.5 4.5l11 11M15.5 4.5l-11 11" />
  </svg>
);

export const SunIcon = ({ className = "size-4" }: P) => (
  <svg viewBox="0 0 16 16" className={className} {...base}>
    <path d="M8 5a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM8 1v2M8 13v2M1 8h2M13 8h2M3 3l1.4 1.4M11.6 11.6 13 13M3 13l1.4-1.4M11.6 4.4 13 3" />
  </svg>
);

export const MoonIcon = ({ className = "size-4" }: P) => (
  <svg viewBox="0 0 16 16" className={className} {...base}>
    <path d="M13.5 9.8A5.8 5.8 0 0 1 6.2 2.5a5.8 5.8 0 1 0 7.3 7.3z" />
  </svg>
);
