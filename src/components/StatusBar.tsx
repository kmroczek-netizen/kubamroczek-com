/** CAD-style status bar: mono facts separated by thin dividers. */
export function StatusBar({ items }: { items: string[] }) {
  const list = items.filter(Boolean);
  return (
    <div className="border-t border-grid-major bg-panel">
      <ul className="grid grid-cols-2 gap-x-4 gap-y-1 px-4 py-2 font-mono text-[11px] leading-4 text-ink lg:flex lg:flex-wrap lg:items-center lg:gap-0 lg:text-xs md:px-6">
        {list.map((item, i) => (
          <li key={item} className="flex items-center">
            {i > 0 && <span aria-hidden className="mx-3 hidden h-3 w-px bg-aluminum lg:inline-block" />}
            <span className="lg:whitespace-nowrap">{item}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
