import Link from "next/link";
import type { Project } from "@/content/site";
import { DrawingSheet } from "./DrawingSheet";
import { FigureFrame } from "./FigureFrame";
import { TitleBlock } from "./TitleBlock";
import { ArrowRightIcon } from "./Icons";

type Props = { project: Project; variant: "flagship" | "wide" | "narrow"; fig: number };

export function StatusTag({ status }: { status?: string }) {
  if (!status) return null;
  return <span className="label-mono inline-block border border-ink px-2 py-1 text-[0.6875rem] text-ink">{status}</span>;
}

/** One project as a drawing sheet. The whole sheet is the link. */
export function ProjectSheet({ project, variant, fig }: Props) {
  const rows = [
    { label: "ROLE", value: project.role },
    { label: "TOOLS", value: project.tools },
    { label: "DATE", value: project.date },
  ];
  const flagship = variant === "flagship";

  const info = (
    <div className="flex h-full flex-col gap-5 p-5 md:p-6">
      <div className="flex flex-wrap items-center gap-3">
        <span className="label-mono text-graphite">{project.partNo}</span>
        <StatusTag status={project.status} />
      </div>
      <h3 className={`display transition-colors duration-150 group-hover:text-layout-blue ${flagship ? "text-[clamp(2rem,4vw,3.5rem)]" : "text-[clamp(1.75rem,3vw,2.5rem)]"}`}>
        {project.title}
      </h3>
      {project.hook && <p className="measure text-graphite">{project.hook}</p>}
      <div className="mt-auto flex flex-col gap-4">
        <TitleBlock rows={[{ label: "PART NO.", value: project.partNo }, ...rows]} className="bg-panel" />
        <span className="label-mono flex items-center gap-2 text-layout-blue opacity-0 transition-all duration-150 group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100 -translate-x-2">
          Open drawing <ArrowRightIcon className="size-3.5" />
        </span>
      </div>
    </div>
  );

  return (
    <Link
      href={`/projects/${project.slug}`}
      className="group block focus-visible:outline-offset-4"
      aria-label={`${project.title}. ${project.hook} Open drawing.`}
    >
      <DrawingSheet borderClass="border-ink group-hover:border-layout-blue" zones={{ cols: flagship ? 6 : 4, rows: 3 }}>
        {flagship ? (
          <div className="grid md:grid-cols-12">
            <div className="p-3 md:col-span-7 md:border-r md:border-grid-major">
              <FigureFrame image={project.cover} fig={fig} caption={project.title} sizes="(min-width: 1280px) 900px, (min-width: 768px) 75vw, 130vw" aspect={project.demo ? "aspect-[9/10]" : "aspect-[4/3]" /* projects with a demo have tall covers */} priority={false} />
            </div>
            <div className="md:col-span-5">{info}</div>
          </div>
        ) : (
          <div>
            <div className="border-b border-grid-major p-3">
              <FigureFrame
                image={project.cover}
                fig={fig}
                caption={project.title}
                sizes={variant === "wide" ? "(min-width: 1280px) 900px, (min-width: 768px) 75vw, 130vw" : "(min-width: 1280px) 840px, (min-width: 768px) 67vw, 167vw"}
                aspect={variant === "wide" ? "aspect-[16/10]" : "aspect-[4/5]"}
              />
            </div>
            {info}
          </div>
        )}
      </DrawingSheet>
    </Link>
  );
}
