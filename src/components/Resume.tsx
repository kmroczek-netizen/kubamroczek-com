import { education, experience, sections, site, skills, type Experience, type SkillRow } from "@/content/site";
import { Section } from "./Container";
import { SectionHeader } from "./SectionHeader";
import { DataTable } from "./DataTable";
import { Button } from "./Button";
import { DownloadIcon, ExternalIcon } from "./Icons";

function Bullets({ items }: { items: string[] }) {
  return (
    <ul className="space-y-2 text-[0.9375rem] leading-relaxed text-graphite">
      {items.filter(Boolean).map((b, i) => (
        <li key={i} className="relative pl-4">
          <span aria-hidden className="absolute left-0 top-[0.7em] h-px w-2 bg-ink" />
          {b}
        </li>
      ))}
    </ul>
  );
}

export function Resume() {
  const s = sections.resume;
  return (
    <Section id={s.id} labelledBy="resume-heading">
      <SectionHeader id="resume-heading" index={s.index} label={s.label} heading={s.heading} dimension={s.dimension} />

      <div className="mb-16 flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:gap-8">
        <Button href={site.resumePath} download size="lg">
          Download resume (PDF) <DownloadIcon />
        </Button>
        <a
          href={site.resumePath}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 font-medium underline decoration-1 underline-offset-4 transition-colors duration-150 hover:text-layout-blue"
        >
          Open in new tab <ExternalIcon />
        </a>
      </div>

      {/* Education */}
      <div className="mb-16 grid grid-cols-1 gap-6 border-t border-ink pt-8 md:grid-cols-12">
        <h3 className="label-mono text-graphite md:col-span-3">Education</h3>
        <div className="md:col-span-9">
          <p className="display text-[clamp(1.5rem,3vw,2.25rem)]">{education.school}</p>
          <p className="mt-2 text-lg">
            {education.degree}
            {education.graduation && <span className="text-graphite">{`, ${education.graduation}`}</span>}
          </p>
          <dl className="mt-6 grid gap-4 text-[0.9375rem] sm:grid-cols-[10rem_1fr]">
            {education.coursework && (
              <>
                <dt className="label-mono pt-1 text-graphite">Coursework</dt>
                <dd className="text-graphite">{education.coursework}</dd>
              </>
            )}
            {education.involvement && (
              <>
                <dt className="label-mono pt-1 text-graphite">Involvement</dt>
                <dd className="text-graphite">{education.involvement}</dd>
              </>
            )}
          </dl>
        </div>
      </div>

      {/* Experience: revision table */}
      <h3 className="label-mono mb-4 text-graphite">Experience / Revision table</h3>
      <div className="mb-16 hidden md:block">
        <DataTable<Experience>
          rowKey={(r) => r.rev}
          rows={experience}
          columns={[
            { key: "rev", header: "Rev", className: "w-16", cell: (r) => <span className="display text-2xl">{r.rev}</span> },
            { key: "dates", header: "Dates", className: "w-44 font-mono text-[0.8125rem] text-graphite", cell: (r) => r.dates },
            {
              key: "co",
              header: "Company / Role",
              className: "w-64",
              cell: (r) => (
                <div>
                  <p className="font-semibold">{r.company}</p>
                  <p className="text-[0.9375rem] text-graphite">{r.role}</p>
                  {r.location && <p className="mt-1 font-mono text-xs text-graphite">{r.location}</p>}
                </div>
              ),
            },
            { key: "what", header: "What I did", cell: (r) => <Bullets items={r.bullets} /> },
          ]}
        />
      </div>
      <ol className="mb-16 space-y-4 md:hidden">
        {experience.map((r) => (
          <li key={r.rev} className="border border-ink bg-panel">
            <div className="flex items-center justify-between border-b border-grid-major px-4 py-3">
              <span className="label-mono">REV {r.rev}</span>
              <span className="font-mono text-xs text-graphite">{r.dates}</span>
            </div>
            <div className="p-4">
              <p className="font-semibold">{r.company}</p>
              <p className="mb-4 text-[0.9375rem] text-graphite">
                {r.role}
                {r.location && `, ${r.location}`}
              </p>
              <Bullets items={r.bullets} />
            </div>
          </li>
        ))}
      </ol>

      {/* Skills: bill of materials */}
      <h3 className="label-mono mb-4 text-graphite">Skills / Bill of materials</h3>
      <DataTable<SkillRow>
        rowKey={(r) => r.item}
        rows={skills}
        columns={[
          { key: "item", header: "Item", className: "w-16 font-mono text-[0.8125rem] sm:w-20", cell: (r) => r.item },
          { key: "cat", header: "Category", className: "w-28 font-semibold sm:w-48", cell: (r) => r.category },
          { key: "parts", header: "Parts", className: "text-graphite", cell: (r) => r.parts },
        ]}
      />
    </Section>
  );
}
