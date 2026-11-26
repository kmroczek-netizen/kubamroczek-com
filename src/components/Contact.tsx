import { contact, sections, site } from "@/content/site";
import { publicFileExists } from "@/lib/assets";
import { Section } from "./Container";
import { SectionHeader } from "./SectionHeader";
import { CopyEmail } from "./CopyEmail";
import { Button } from "./Button";
import { ImageWithFallback } from "./ImageWithFallback";

export function Contact() {
  const s = sections.contact;
  return (
    <Section id={s.id} labelledBy="contact-heading">
      <SectionHeader index={s.index} label={s.label} dimension={s.dimension} />
      <div className="flex flex-col gap-8 md:flex-row md:items-end md:gap-10">
        <div className="relative size-24 shrink-0 overflow-hidden rounded-full border border-ink md:size-32">
          <ImageWithFallback src={contact.headshot.src} alt={contact.headshot.alt} sizes="128px" exists={publicFileExists(contact.headshot.src)} position={contact.headshot.position} />
        </div>
        <h2 id="contact-heading" className="display text-[clamp(3rem,9vw,8.5rem)]">
          {contact.heading}
        </h2>
      </div>
      {contact.line && <p className="mt-8 text-lg text-graphite">{contact.line}</p>}

      <div className="mt-12 flex flex-col gap-6 border-t border-ink pt-8 md:flex-row md:items-center md:justify-between">
        <div className="flex min-w-0 flex-wrap items-center gap-3">
          <a
            href={`mailto:${site.email}`}
            className="display break-all text-[clamp(1.5rem,3.2vw,2.5rem)] underline decoration-1 underline-offset-[6px] transition-colors duration-150 hover:text-layout-blue"
          >
            {site.email}
          </a>
          <CopyEmail email={site.email} />
        </div>
        <div className="flex flex-wrap gap-3">
          {site.linkedin && (
            <Button href={site.linkedin} external variant="outline">
              LinkedIn ↗
            </Button>
          )}
          {site.instagram && (
            <Button href={site.instagram} external variant="outline">
              Instagram ↗
            </Button>
          )}
        </div>
      </div>
      <p className="label-mono mt-8 text-graphite">
        {[site.location, site.availability].filter(Boolean).join(" | ")}
      </p>
    </Section>
  );
}
