"use client";

import { motion, useMotionValueEvent, useScroll, useTransform } from "motion/react";
import { useRef } from "react";
import { hero, site } from "@/content/site";
import { SelectionProvider } from "./drone/selection";
import { DroneViewer } from "./DroneViewer";
import { FeatureTree } from "./FeatureTree";
import { StatusBar } from "./StatusBar";
import { Button } from "./Button";
import { DownloadIcon } from "./Icons";
import { useReducedMotion } from "./useReducedMotion";

/** The CAD workspace: feature tree, 3D viewport, headline, status bar. */
export function Hero() {
  const reduced = useReducedMotion();
  const section = useRef<HTMLElement>(null);
  const explode = useRef(0);
  const { scrollYProgress } = useScroll({ target: section, offset: ["start start", "end end"] });
  useMotionValueEvent(scrollYProgress, "change", (v) => {
    explode.current = reduced ? 0 : Math.min(1, Math.max(0, (v - 0.08) / 0.72));
  });
  const opacity = useTransform(scrollYProgress, [0.05, 0.4], [1, 0]);
  const y = useTransform(scrollYProgress, [0.05, 0.4], [0, -24]);

  return (
    <SelectionProvider>
      <section ref={section} aria-labelledby="hero-heading" className={`relative ${reduced ? "" : "h-[140svh] lg:h-[180svh]"}`}>
        <div className={`${reduced ? "" : "sticky top-14"} flex h-[calc(100svh-3.5rem)] min-h-[560px] flex-col`}>
          <div className="flex min-h-0 flex-1">
            <FeatureTree className="hidden w-[260px] shrink-0 border-r border-grid-major lg:flex" />

            <div className="bg-drafting relative flex min-h-0 flex-1 flex-col">
              <motion.div
                style={reduced ? undefined : { opacity, y }}
                className="relative z-10 px-4 pb-2 pt-6 md:px-8 lg:pointer-events-none lg:absolute lg:bottom-8 lg:left-8 lg:p-0"
              >
                <p className="label-mono mb-3 text-graphite">{hero.label}</p>
                <h1 id="hero-heading" className="display text-[clamp(3.5rem,min(8vw,14svh),9.5rem)]">
                  <span className="block">Kuba</span>
                  <span className="block">Mroczek</span>
                </h1>
                <p className="mt-4 max-w-[34ch] text-[clamp(1.0625rem,1.4vw,1.375rem)] leading-snug text-ink">{hero.subline}</p>
                <div className="pointer-events-auto mt-6 flex flex-wrap gap-3">
                  <Button href={site.resumePath} download>
                    {hero.primaryCta} <DownloadIcon />
                  </Button>
                  <Button href="#projects" variant="outline" className="bg-panel">
                    {hero.secondaryCta}
                  </Button>
                </div>
              </motion.div>

              <div className="relative min-h-[46svh] flex-1">
                <DroneViewer mode="hero" explode={explode} />
              </div>
            </div>
          </div>
          <StatusBar items={hero.statusBar} />
        </div>
      </section>
    </SelectionProvider>
  );
}
