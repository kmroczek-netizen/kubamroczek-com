"use client";

import Link from "next/link";
import { droneModel } from "@/content/site";
import { useSelection } from "./drone/selection";
import { ArrowRightIcon } from "./Icons";

/** Tiny tree glyph: vertical trunk + branch, like CAD feature trees. */
function Branch({ last }: { last: boolean }) {
  return (
    <svg viewBox="0 0 16 28" className="h-7 w-4 shrink-0 text-aluminum" aria-hidden>
      <path d={last ? "M6 0v14h8" : "M6 0v28M6 14h8"} fill="none" stroke="currentColor" strokeWidth="1" />
    </svg>
  );
}

function PartGlyph({ added }: { added?: boolean }) {
  // solid body vs. code-built body (dashed)
  return (
    <svg viewBox="0 0 12 12" className="size-3 shrink-0" aria-hidden>
      <path d="M1.5 3.5 6 1l4.5 2.5v5L6 11l-4.5-2.5z M1.5 3.5 6 6l4.5-2.5M6 6v5" fill="none" stroke="currentColor" strokeWidth="1" strokeDasharray={added ? "2 1.2" : undefined} />
    </svg>
  );
}

export function FeatureTree({ showLink = true, className = "" }: { showLink?: boolean; className?: string }) {
  const { active, pinned, setHovered, togglePinned } = useSelection();
  const parts = droneModel.parts;

  return (
    <div className={`flex min-h-0 flex-col bg-panel ${className}`}>
      <div className="flex items-center justify-between gap-2 border-b border-grid-major px-3 py-2.5">
        <span className="truncate font-mono text-xs font-medium text-ink" title={droneModel.documentName}>
          {droneModel.documentName}
        </span>
        {droneModel.revision && <span className="shrink-0 border border-ink px-1.5 py-0.5 font-mono text-[10px] leading-none">{droneModel.revision}</span>}
      </div>
      <p className="label-mono px-3 pb-1 pt-3 text-[10px] text-graphite">Parts</p>
      <ul className="min-h-0 flex-1 overflow-y-auto px-2 pb-3" aria-label="Parts in the drone assembly" onMouseLeave={() => setHovered(null)}>
        {parts.map((p, i) => {
          const isActive = active === p.id;
          return (
            <li key={p.id} className="flex items-stretch">
              <Branch last={i === parts.length - 1} />
              <button
                type="button"
                aria-pressed={pinned === p.id}
                onMouseEnter={() => setHovered(p.id)}
                onFocus={() => setHovered(p.id)}
                onBlur={() => setHovered(null)}
                onClick={() => togglePinned(p.id)}
                className={`-my-px flex min-w-0 flex-1 items-center gap-2 border px-2 py-1 text-left font-mono text-xs transition-colors duration-150 focus-visible:outline-offset-0 ${
                  isActive ? "border-layout-blue bg-layout-blue/10 text-layout-blue" : "border-transparent text-ink hover:bg-grid/60"
                }`}
              >
                <PartGlyph added={p.added} />
                <span className="shrink-0">
                  {p.label}
                  {p.count && p.count > 1 ? ` (${p.count})` : ""}
                </span>
                <span className={`ml-auto min-w-0 truncate pl-2 text-right text-[11px] ${isActive ? "text-layout-blue" : "text-graphite"}`}>{p.meta}</span>
              </button>
            </li>
          );
        })}
      </ul>
      {showLink && (
        <div className="border-t border-grid-major px-3 py-3">
          <Link href="/projects/fpv-drone" className="inline-flex items-center gap-1.5 font-mono text-xs text-ink underline decoration-1 underline-offset-4 transition-colors duration-150 hover:text-layout-blue">
            Open full build <ArrowRightIcon className="size-3.5" />
          </Link>
        </div>
      )}
    </div>
  );
}
