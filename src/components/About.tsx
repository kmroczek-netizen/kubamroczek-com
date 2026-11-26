import { about, sections } from "@/content/site";
import { Container, Section } from "./Container";
import { SectionHeader } from "./SectionHeader";
import { FigureFrame } from "./FigureFrame";
import { RichText } from "./RichText";

export function About() {
  const s = sections.about;
  return (
    <>
      <Section id={s.id} labelledBy="about-heading" className="pb-24! md:pb-32!">
        <SectionHeader index={s.index} label={s.label} dimension={s.dimension} />
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12 md:gap-8">
          <div className="md:col-span-5">
            <FigureFrame image={about.photo} fig={1} sizes="(min-width: 1280px) 840px, (min-width: 768px) 67vw, 167vw" aspect="aspect-[4/5]" />
          </div>
          <div className="md:col-span-7 md:pl-8">
            {about.label && <p className="label-mono mb-4 text-graphite">{about.label}</p>}
            <h2 id="about-heading" className="display mb-8 text-[clamp(2.25rem,4.4vw,4rem)]">
              {about.heading}
            </h2>
            <div className="measure space-y-5 text-graphite">
              {about.paragraphs.filter(Boolean).map((p, i) => (
                <p key={i}>
                  <RichText text={p} />
                </p>
              ))}
            </div>
          </div>
        </div>
      </Section>

      {about.band.heading && (
        <section aria-labelledby="band-heading" className="border-y border-grid-major bg-panel py-24 md:py-32">
          <Container>
            <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
              <div className="md:col-span-5">
                {about.band.label && <p className="label-mono mb-4 text-graphite">{about.band.label}</p>}
                <h3 id="band-heading" className="display text-[clamp(2.25rem,5vw,4.5rem)]">
                  {about.band.heading}
                </h3>
              </div>
              <div className="measure space-y-5 text-graphite md:col-span-7 md:pl-8">
                {about.band.paragraphs.filter(Boolean).map((p, i) => (
                  <p key={i}>
                    <RichText text={p} />
                  </p>
                ))}
              </div>
            </div>
          </Container>
        </section>
      )}
    </>
  );
}
