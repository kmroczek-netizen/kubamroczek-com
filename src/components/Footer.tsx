import Link from "next/link";
import { footer } from "@/content/site";
import { Container } from "./Container";

export function Footer() {
  const cells = [
    { label: "DRAWN BY", value: footer.drawnBy },
    { label: "CHECKED BY", value: footer.checkedBy },
    { label: "REVISION", value: footer.revision },
    { label: "SHEET", value: footer.sheet.replace(/^SHEET\s*/i, "") },
    { label: "©", value: String(new Date().getFullYear()) },
  ].filter((c) => c.value);
  return (
    <footer className="bg-drafting border-t border-grid-major py-12 md:py-16">
      <Container>
        <dl className="grid grid-cols-2 border-l border-t border-ink bg-panel md:grid-cols-5">
          {cells.map((c) => (
            <div key={c.label} className="border-b border-r border-ink px-4 py-3 last:odd:col-span-2 md:last:odd:col-span-1">
              <dt className="label-mono text-[0.6875rem] text-graphite">{c.label}</dt>
              <dd className="mt-1 font-mono text-sm">{c.value}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-4 flex justify-end">
          <Link href="/privacy" className="label-mono text-graphite transition-colors duration-150 hover:text-layout-blue">
            Privacy
          </Link>
        </div>
      </Container>
    </footer>
  );
}
