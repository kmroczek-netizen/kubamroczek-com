import type { ReactNode } from "react";

export type Column<T> = {
  key: string;
  header: string;
  cell: (row: T) => ReactNode;
  className?: string; // width / alignment
};

/** Drawing-style table: mono uppercase headers, hairline rows, no zebra stripes. */
export function DataTable<T>({ columns, rows, caption, rowKey }: { columns: Column<T>[]; rows: T[]; caption?: string; rowKey: (r: T) => string }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse border border-ink text-left">
        {caption && <caption className="label-mono mb-3 text-left text-graphite">{caption}</caption>}
        <thead>
          <tr className="border-b border-ink bg-panel">
            {columns.map((c) => (
              <th key={c.key} scope="col" className={`label-mono border-r border-grid-major px-4 py-3 font-medium text-ink last:border-r-0 ${c.className ?? ""}`}>
                {c.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={rowKey(r)} className="border-b border-grid-major align-baseline last:border-b-0">
              {columns.map((c) => (
                <td key={c.key} className={`border-r border-grid-major px-4 py-4 last:border-r-0 ${c.className ?? ""}`}>
                  {c.cell(r)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
