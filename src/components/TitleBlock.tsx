import { RichText } from "./RichText";

export type TitleRow = { label: string; value?: string | string[] };

/** Small grid table like the title block of an engineering drawing. Empty rows are hidden. */
export function TitleBlock({ rows, className = "" }: { rows: TitleRow[]; className?: string }) {
  const visible = rows
    .map((r) => ({ ...r, value: Array.isArray(r.value) ? r.value.filter(Boolean).join(", ") : r.value }))
    .filter((r) => r.value && r.value.trim() !== "");
  if (!visible.length) return null;
  return (
    <dl className={`grid grid-cols-[auto_1fr] border-l border-t border-ink text-sm ${className}`}>
      {visible.map((r) => (
        <div key={r.label} className="contents">
          <dt className="label-mono border-b border-r border-ink px-3 py-2 text-[0.6875rem] text-graphite">{r.label}</dt>
          <dd className="border-b border-r border-ink px-3 py-2 leading-snug">{r.value && <RichText text={r.value} />}</dd>
        </div>
      ))}
    </dl>
  );
}
