/** Renders **bold** and __underline__ markers from site.ts. They can be nested: **__both__**. Nothing else is parsed. */
export function RichText({ text }: { text: string }) {
  const parts = text.split(/(\*\*.+?\*\*|__.+?__)/g).filter(Boolean);
  return (
    <>
      {parts.map((p, i) => {
        const inner = p.slice(2, -2);
        if (inner && p.startsWith("**") && p.endsWith("**")) {
          return (
            <strong key={i} className="font-semibold text-ink">
              <RichText text={inner} />
            </strong>
          );
        }
        if (inner && p.startsWith("__") && p.endsWith("__")) {
          return (
            <span key={i} className="underline decoration-1 underline-offset-4">
              <RichText text={inner} />
            </span>
          );
        }
        return <span key={i}>{p}</span>;
      })}
    </>
  );
}
