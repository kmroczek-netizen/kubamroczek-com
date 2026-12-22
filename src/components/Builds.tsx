import { projects, sections } from "@/content/site";
import { Section } from "./Container";
import { SectionHeader } from "./SectionHeader";
import { ProjectSheet } from "./ProjectSheet";

export function Builds() {
  const s = sections.projects;
  const [flagship, ...rest] = projects;
  return (
    <Section id={s.id} labelledBy="projects-heading">
      <SectionHeader id="projects-heading" index={s.index} label={s.label} heading={s.heading} dimension={s.dimension} />
      <div className="grid grid-cols-1 gap-8 md:grid-cols-12 md:gap-x-8 md:gap-y-12">
        {flagship && (
          <div className="md:col-span-12">
            <ProjectSheet project={flagship} variant="flagship" fig={1} />
          </div>
        )}
        {rest.map((p, i) => {
          // staggered pair: 7 cols then 5 cols pushed down; repeats for more projects
          const wide = i % 2 === 0;
          // a project left over without a partner gets a full-width sheet instead of a gap
          if (wide && i === rest.length - 1) {
            return (
              <div key={p.slug} className="md:col-span-12">
                <ProjectSheet project={p} variant="flagship" fig={i + 2} />
              </div>
            );
          }
          return (
            <div key={p.slug} className={wide ? "md:col-span-7" : "md:col-span-5 md:mt-24"}>
              <ProjectSheet project={p} variant={wide ? "wide" : "narrow"} fig={i + 2} />
            </div>
          );
        })}
      </div>
    </Section>
  );
}
