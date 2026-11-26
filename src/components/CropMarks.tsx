/** Thin corner crop marks around a figure. */
export function CropMarks({ color = "border-ink" }: { color?: string }) {
  const c = `pointer-events-none absolute size-3 ${color}`;
  return (
    <span aria-hidden>
      <span className={`${c} left-0 top-0 border-l border-t`} />
      <span className={`${c} right-0 top-0 border-r border-t`} />
      <span className={`${c} bottom-0 left-0 border-b border-l`} />
      <span className={`${c} bottom-0 right-0 border-b border-r`} />
    </span>
  );
}
