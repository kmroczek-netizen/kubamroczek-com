import type { ReactNode } from "react";
import { DimensionLine } from "./DimensionLine";

type Props = {
  index: string; // "02"
  label: string; // "BUILDS"
  heading?: ReactNode;
  dimension?: string; // "3 BUILDS"
  eyebrow?: string; // optional extra label above the heading
  id?: string; // id for the heading (aria-labelledby)
};

/** `02 / BUILDS` label, big heading, and a dimension line underneath. */
export function SectionHeader({ index, label, heading, dimension, eyebrow, id }: Props) {
  return (
    <header className="mb-12 md:mb-16">
      <p className="label-mono mb-6 text-graphite">
        {index} / {label}
      </p>
      {eyebrow && <p className="label-mono mb-3 text-ink">{eyebrow}</p>}
      {heading && (
        <h2 id={id} className="display mb-8 max-w-[18ch] text-[clamp(2.5rem,6vw,5.5rem)]">
          {heading}
        </h2>
      )}
      <DimensionLine label={dimension} />
    </header>
  );
}
