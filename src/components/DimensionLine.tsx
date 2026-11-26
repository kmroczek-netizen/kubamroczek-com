"use client";

import { motion } from "motion/react";

/**
 * Horizontal dimension line: thin line, perpendicular end ticks, centred mono label.
 * Draws itself once when it enters the viewport (the site's only scroll reveal).
 */
export function DimensionLine({ label, className = "" }: { label?: string; className?: string }) {
  return (
    <div className={`relative h-6 w-full text-ink ${className}`} aria-hidden={!label}>
      <motion.div
        className="absolute inset-0"
        initial={{ clipPath: "inset(0 100% 0 0)" }}
        whileInView={{ clipPath: "inset(0 0% 0 0)" }}
        viewport={{ once: true, margin: "0px 0px -10% 0px" }}
        transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
      >
        {/* end ticks */}
        <span className="absolute left-0 top-1/2 h-4 w-px -translate-y-1/2 bg-ink" />
        <span className="absolute right-0 top-1/2 h-4 w-px -translate-y-1/2 bg-ink" />
        {/* arrowheads */}
        <span className="absolute left-px top-1/2 -translate-y-1/2 border-y-[3px] border-l-[7px] border-y-transparent border-l-ink" style={{ transform: "translateY(-50%) rotate(180deg)" }} />
        <span className="absolute right-px top-1/2 -translate-y-1/2 border-y-[3px] border-l-[7px] border-y-transparent border-l-ink" />
        {/* line */}
        <span className="absolute inset-x-0 top-1/2 h-px bg-ink" />
      </motion.div>
      {label && (
        <span className="label-mono absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 bg-paper px-3 text-ink">{label}</span>
      )}
    </div>
  );
}
