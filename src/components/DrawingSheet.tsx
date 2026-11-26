import type { ReactNode } from "react";

type Props = {
  children: ReactNode;
  className?: string;
  /** Zone letters down the side and numbers along the top. */
  zones?: { cols?: number; rows?: number };
  /** Classes for the outer border (use group-hover:border-layout-blue for links). */
  borderClass?: string;
};

const LETTERS = "ABCDEFGH";

/**
 * A container styled like an engineering drawing: outer 1px border, inner border,
 * and tiny zone markers in the margin between them.
 */
export function DrawingSheet({ children, className = "", zones = { cols: 4, rows: 3 }, borderClass = "border-ink" }: Props) {
  const cols = zones.cols ?? 4;
  const rows = zones.rows ?? 3;
  return (
    <div className={`relative border bg-panel p-5 transition-colors duration-150 ${borderClass} ${className}`}>
      {/* zone numbers (top) */}
      <div aria-hidden className="pointer-events-none absolute inset-x-5 top-0 flex h-5 font-mono text-[10px] leading-5 text-graphite">
        {Array.from({ length: cols }, (_, i) => (
          <span key={i} className="flex-1 border-l border-grid-major text-center first:border-l-0">
            {i + 1}
          </span>
        ))}
      </div>
      {/* zone letters (left) */}
      <div aria-hidden className="pointer-events-none absolute inset-y-5 left-0 flex w-5 flex-col font-mono text-[10px] text-graphite">
        {Array.from({ length: rows }, (_, i) => (
          <span key={i} className="flex flex-1 items-center justify-center border-t border-grid-major first:border-t-0">
            {LETTERS[i]}
          </span>
        ))}
      </div>
      {/* inner border */}
      <div className={`relative h-full border transition-colors duration-150 ${borderClass}`}>{children}</div>
    </div>
  );
}
