"use client";

import Image from "next/image";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import type { SiteImage } from "@/content/site";
import { ImageWithFallback } from "./ImageWithFallback";
import { CropMarks } from "./CropMarks";
import { ArrowLeftIcon, ArrowRightIcon, CloseIcon } from "./Icons";
import { useFocusTrap } from "./useFocusTrap";

type Item = SiteImage & { exists: boolean };
type Section = { title: string; note?: string; images: Item[] };

/** Alternates a two-up row and a full-width image. Click opens the lightbox. */
export function Gallery({ images, figStart }: { images: Item[]; figStart: number }) {
  const [open, setOpen] = useState<number | null>(null);
  const rows: number[][] = [];
  let i = 0;
  let two = true;
  while (i < images.length) {
    if (two && i + 1 < images.length) {
      rows.push([i, i + 1]);
      i += 2;
    } else {
      rows.push([i]);
      i += 1;
    }
    two = !two;
  }
  // only real photos open in the lightbox
  const viewable = images.map((im, idx) => (im.exists ? idx : -1)).filter((x) => x >= 0);

  return (
    <>
      <div className="space-y-8">
        {rows.map((row) => (
          <div key={row.join("-")} className={`grid gap-8 ${row.length === 2 ? "md:grid-cols-2" : ""}`}>
            {row.map((idx) => {
              const im = images[idx];
              return (
                <figure key={im.src}>
                  <button
                    type="button"
                    disabled={!im.exists}
                    onClick={() => setOpen(idx)}
                    className="group relative block w-full p-2 text-left enabled:cursor-zoom-in"
                    aria-label={im.exists ? `Open image: ${im.alt}` : undefined}
                  >
                    <CropMarks />
                    <span className={`relative block overflow-hidden ${im.fit === "contain" ? "bg-white" : "bg-panel"} ${row.length === 2 ? "aspect-[4/3]" : "aspect-[16/9]"}`}>
                      <ImageWithFallback src={im.src} alt={im.alt} exists={im.exists} position={im.position} fit={im.fit} sizes={row.length === 2 ? "(min-width: 1280px) 900px, (min-width: 768px) 70vw, 150vw" : "(min-width: 1280px) 1600px, 130vw"} />
                    </span>
                  </button>
                  <figcaption className="label-mono mt-2 px-2 text-graphite">
                    <span className="text-ink">FIG. {figStart + idx}</span>
                    <span className="whitespace-pre">{"  "}</span>
                    <span className="normal-case tracking-normal">{im.caption || im.alt}</span>
                  </figcaption>
                </figure>
              );
            })}
          </div>
        ))}
      </div>
      <Lightbox images={images} order={viewable} index={open} onChange={setOpen} />
    </>
  );
}

/** One clickable photo cell with crop marks and a FIG. caption. */
function Cell({ im, fig, aspect, sizes, onOpen }: { im: Item; fig: number; aspect: string; sizes: string; onOpen: () => void }) {
  return (
    <figure>
      <button
        type="button"
        disabled={!im.exists}
        onClick={onOpen}
        className="group relative block w-full p-2 text-left enabled:cursor-zoom-in"
        aria-label={im.exists ? `Open image: ${im.alt}` : undefined}
      >
        <CropMarks />
        <span className={`relative block overflow-hidden ${im.fit === "contain" ? "bg-white" : "bg-panel"} ${aspect}`}>
          <ImageWithFallback src={im.src} alt={im.alt} exists={im.exists} position={im.position} fit={im.fit} sizes={sizes} />
        </span>
      </button>
      <figcaption className="label-mono mt-2 px-2 text-graphite">
        <span className="text-ink">FIG. {fig}</span>
        <span className="whitespace-pre">{"  "}</span>
        <span className="normal-case tracking-normal">{im.caption || im.alt}</span>
      </figcaption>
    </figure>
  );
}

/** Photos grouped under small headings, three across on desktop. One lightbox covers every section. */
export function SectionedGallery({ sections, figStart }: { sections: Section[]; figStart: number }) {
  const [open, setOpen] = useState<number | null>(null);
  const images = sections.flatMap((s) => s.images);
  const viewable = images.map((im, idx) => (im.exists ? idx : -1)).filter((x) => x >= 0);
  let idx = 0;
  return (
    <>
      <div className="space-y-14">
        {sections.map((sec, si) => (
          <section key={sec.title} aria-labelledby={`gallery-sec-${si}`}>
            <div className="mb-4 flex items-baseline gap-3 border-b border-grid-major pb-2">
              <span className="label-mono text-graphite">{String(si + 1).padStart(2, "0")}</span>
              <h3 id={`gallery-sec-${si}`} className="font-mono text-sm font-medium uppercase tracking-wider text-ink">
                {sec.title}
              </h3>
            </div>
            {sec.note && <p className="measure mb-4 text-graphite">{sec.note}</p>}
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {sec.images.map((im) => {
                const i = idx++;
                return <Cell key={im.src} im={im} fig={figStart + i} aspect="aspect-[3/4]" sizes="(min-width: 1280px) 420px, (min-width: 1024px) 34vw, (min-width: 640px) 50vw, 100vw" onOpen={() => setOpen(i)} />;
              })}
            </div>
          </section>
        ))}
      </div>
      <Lightbox images={images} order={viewable} index={open} onChange={setOpen} />
    </>
  );
}

function Lightbox({ images, order, index, onChange }: { images: Item[]; order: number[]; index: number | null; onChange: (i: number | null) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const close = useCallback(() => onChange(null), [onChange]);
  useFocusTrap(ref, index !== null, close);
  const step = useCallback(
    (d: number) => {
      if (index === null || !order.length) return;
      const pos = order.indexOf(index);
      onChange(order[(pos + d + order.length) % order.length]);
    },
    [index, order, onChange],
  );
  useEffect(() => {
    if (index === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [index, step]);

  const im = index !== null ? images[index] : null;
  return (
    <AnimatePresence>
      {im && (
        <motion.div
          ref={ref}
          role="dialog"
          aria-modal="true"
          aria-label={im.alt}
          className="fixed inset-0 z-50 flex flex-col bg-paper/95"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={(e) => e.target === e.currentTarget && close()}
        >
          <div className="flex h-14 items-center justify-between border-b border-grid-major bg-panel px-4">
            <span className="label-mono text-graphite">
              {order.indexOf(index!) + 1} / {order.length}
            </span>
            <div className="flex gap-2">
              {order.length > 1 && (
                <>
                  <button type="button" onClick={() => step(-1)} className="inline-flex size-9 items-center justify-center border border-grid-major transition-colors duration-150 hover:border-ink" aria-label="Previous image">
                    <ArrowLeftIcon />
                  </button>
                  <button type="button" onClick={() => step(1)} className="inline-flex size-9 items-center justify-center border border-grid-major transition-colors duration-150 hover:border-ink" aria-label="Next image">
                    <ArrowRightIcon />
                  </button>
                </>
              )}
              <button type="button" onClick={close} className="inline-flex size-9 items-center justify-center border border-grid-major transition-colors duration-150 hover:border-ink" aria-label="Close">
                <CloseIcon />
              </button>
            </div>
          </div>
          <motion.div
            key={im.src}
            className="relative m-4 flex-1 md:m-10"
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.2 }}
            onClick={(e) => e.target === e.currentTarget && close()}
          >
            <Image src={im.src} alt={im.alt} fill sizes="100vw" className="object-contain" />
          </motion.div>
          <p className="px-4 pb-4 text-center text-sm text-graphite">{im.alt}</p>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
