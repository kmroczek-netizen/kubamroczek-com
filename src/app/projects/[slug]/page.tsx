import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { projects, site, type SiteImage, type Spec } from "@/content/site";
import { publicFileExists } from "@/lib/assets";
import { Container } from "@/components/Container";
import { DataTable } from "@/components/DataTable";
import { DimensionLine } from "@/components/DimensionLine";
import { FigureFrame } from "@/components/FigureFrame";
import { Gallery, SectionedGallery } from "@/components/Gallery";
import { InspectBlock } from "@/components/InspectBlock";
import { RichText } from "@/components/RichText";
import { StatusTag } from "@/components/ProjectSheet";
import { TitleBlock } from "@/components/TitleBlock";
import { Button } from "@/components/Button";
import { ArrowLeftIcon, ArrowRightIcon, DownloadIcon } from "@/components/Icons";

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}
export const dynamicParams = false;

export async function generateMetadata({ params }: PageProps<"/projects/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const p = projects.find((x) => x.slug === slug);
  if (!p) return {};
  return {
    title: p.title,
    description: p.hook,
    alternates: { canonical: `/projects/${p.slug}` },
    openGraph: { title: `${p.title} | ${site.name}`, description: p.hook, url: `/projects/${p.slug}` },
  };
}

/** Marks whether the files exist, so a missing one shows the placeholder instead of breaking. */
const withExists = (images: SiteImage[]) =>
  images.filter((g) => g.src).map((g) => ({ ...g, exists: publicFileExists(g.src) && (!g.video || publicFileExists(g.video)) }));

function Story({ heading, text }: { heading: string; text?: string }) {
  if (!text) return null;
  return (
    <section className="grid gap-4 border-t border-ink pt-8 md:grid-cols-12">
      <h2 className="label-mono text-graphite md:col-span-3">{heading}</h2>
      <p className="measure text-lg leading-relaxed md:col-span-9"><RichText text={text} /></p>
    </section>
  );
}

export default async function ProjectPage({ params }: PageProps<"/projects/[slug]">) {
  const { slug } = await params;
  const index = projects.findIndex((x) => x.slug === slug);
  if (index < 0) notFound();
  const p = projects[index];
  const next = projects[(index + 1) % projects.length];
  const gallery = withExists(p.gallery ?? []);
  const sections = (p.gallerySections ?? [])
    .map((sec) => ({ ...sec, images: withExists(sec.images) }))
    .filter((sec) => sec.images.length > 0);
  // FIG. 1 = cover, then the demo video and 3D model if the project has them, then the gallery
  const galleryFig = 2 + (p.demo ? 1 : 0) + (p.showModel ? 1 : 0);

  return (
    <article className="py-12 md:py-16">
      <Container>
        <Link href="/#projects" className="label-mono inline-flex items-center gap-2 text-graphite transition-colors duration-150 hover:text-layout-blue">
          <ArrowLeftIcon className="size-3.5" /> All builds
        </Link>

        {/* Title block header */}
        <header className="mt-10 grid gap-8 md:grid-cols-12 md:items-end">
          <div className="md:col-span-7">
            <div className="mb-5 flex flex-wrap items-center gap-3">
              <span className="label-mono text-graphite">{p.partNo}</span>
              <StatusTag status={p.status} />
            </div>
            <h1 className="display text-[clamp(2.75rem,7vw,6.5rem)]">{p.title}</h1>
            {p.hook && <p className="measure mt-6 text-xl leading-snug text-graphite">{p.hook}</p>}
          </div>
          <div className="md:col-span-5">
            <TitleBlock
              rows={[
                { label: "PART NO.", value: p.partNo },
                { label: "TITLE", value: p.title },
                { label: "STATUS", value: p.status },
                { label: "DATE", value: p.date },
                { label: "ROLE", value: p.role },
                { label: "TOOLS", value: p.tools },
              ]}
              className="bg-panel"
            />
          </div>
        </header>

        <DimensionLine className="my-12" label={p.partNo} />

        {p.demo ? (
          <div className="grid gap-8 md:grid-cols-2">
            <FigureFrame image={p.cover} fig={1} caption={p.cover.caption ?? p.title} sizes="(min-width: 1280px) 640px, (min-width: 768px) 50vw, 100vw" aspect="aspect-[3/4]" priority />
            <FigureFrame image={p.demo} fig={2} sizes="(min-width: 1280px) 640px, (min-width: 768px) 50vw, 100vw" aspect="aspect-[3/4]" />
          </div>
        ) : (
          <FigureFrame image={p.cover} fig={1} caption={p.cover.caption ?? p.title} sizes="(min-width: 1280px) 1600px, 130vw" aspect="aspect-[16/9]" priority />
        )}

        <div className="mt-20 space-y-20 md:mt-24 md:space-y-24">
          {p.specs && p.specs.length > 0 && (
            <section aria-labelledby="specs-heading">
              <h2 id="specs-heading" className="label-mono mb-4 text-graphite">
                Specifications
              </h2>
              <DataTable<Spec>
                rowKey={(r) => r.label}
                rows={p.specs.filter((s) => s.value)}
                columns={[
                  { key: "label", header: "Spec", className: "w-40 font-mono text-[0.8125rem] uppercase tracking-wide text-graphite sm:w-64", cell: (r) => r.label },
                  { key: "value", header: "Value", cell: (r) => r.value },
                ]}
              />
            </section>
          )}

          {p.showModel && (
            <section aria-labelledby="model-heading">
              <h2 id="model-heading" className="label-mono mb-4 text-graphite">
                3D inspect / drag to orbit, scroll to zoom
              </h2>
              <InspectBlock />
            </section>
          )}

          {(p.story?.build || p.story?.wrong || p.story?.result) && (
            <div className="space-y-12">
              <Story heading="The build" text={p.story?.build} />
              <Story heading="What went wrong" text={p.story?.wrong} />
              <Story heading="Result" text={p.story?.result} />
            </div>
          )}

          {(gallery.length > 0 || sections.length > 0) && (
            <section aria-labelledby="gallery-heading">
              <h2 id="gallery-heading" className="label-mono mb-4 text-graphite">
                Gallery
              </h2>
              {p.galleryNote && <p className="measure mb-8 text-graphite">{p.galleryNote}</p>}
              {sections.length > 0 ? <SectionedGallery sections={sections} figStart={galleryFig} /> : <Gallery images={gallery} figStart={galleryFig} />}
            </section>
          )}
        </div>

        <nav aria-label="More builds" className="mt-24 flex flex-col gap-6 border-t border-ink pt-8 sm:flex-row sm:items-center sm:justify-between">
          <Link href={`/projects/${next.slug}`} className="group flex flex-col gap-1">
            <span className="label-mono text-graphite">{next.partNo}</span>
            <span className="display inline-flex items-center gap-3 text-[clamp(1.75rem,4vw,3rem)] transition-colors duration-150 group-hover:text-layout-blue">
              Next build <ArrowRightIcon className="size-6" />
            </span>
            <span className="text-graphite">{next.title}</span>
          </Link>
          <Button href={site.resumePath} download size="sm">
            Resume PDF <DownloadIcon />
          </Button>
        </nav>
      </Container>
    </article>
  );
}
