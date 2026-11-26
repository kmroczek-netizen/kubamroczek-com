"use client";

import { useEffect, useRef, useState } from "react";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import { droneModel } from "@/content/site";
import { SelectionProvider } from "./drone/selection";
import { DroneViewer } from "./DroneViewer";
import { FeatureTree } from "./FeatureTree";
import { DrawingSheet } from "./DrawingSheet";

/** Project page 3D block: orbit + zoom, view cube, explode slider, reset, feature tree. */
export function InspectBlock() {
  const host = useRef<HTMLDivElement>(null);
  const [mounted, setMounted] = useState(false);
  const [pct, setPct] = useState(0);
  const explode = useRef(0);
  const controls = useRef<OrbitControlsImpl | null>(null);

  // only mount the canvas once it scrolls near the viewport
  useEffect(() => {
    const el = host.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setMounted(true);
          io.disconnect();
        }
      },
      { rootMargin: "200px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    explode.current = pct / 100;
  }, [pct]);

  return (
    <SelectionProvider>
      <figure>
        <DrawingSheet zones={{ cols: 6, rows: 4 }}>
          <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_260px]">
            <div ref={host} className="bg-drafting relative h-[56svh] min-h-[320px] border-b border-grid-major lg:h-[600px] lg:border-b-0 lg:border-r">
              {mounted ? (
                <DroneViewer mode="inspect" explode={explode} controlsRef={controls} />
              ) : (
                <p className="label-mono absolute left-4 top-4 text-graphite">Regenerating model...</p>
              )}
            </div>
            <FeatureTree showLink={false} className="max-h-[600px]" />
          </div>
          <div className="flex flex-col gap-4 border-t border-grid-major px-4 py-4 sm:flex-row sm:items-center">
            <label htmlFor="explode" className="label-mono shrink-0 text-ink">
              Explode <span className="inline-block w-12 text-right text-graphite">{pct}%</span>
            </label>
            <input
              id="explode"
              type="range"
              min={0}
              max={100}
              step={1}
              value={pct}
              onChange={(e) => setPct(Number(e.target.value))}
              aria-valuetext={`${pct} percent exploded`}
              className="h-6 w-full flex-1 cursor-pointer accent-layout-blue"
            />
            <button
              type="button"
              onClick={() => {
                controls.current?.reset();
                setPct(0);
              }}
              className="h-9 shrink-0 border border-ink px-3 font-mono text-xs uppercase tracking-wider transition-colors duration-150 hover:bg-ink hover:text-paper"
            >
              Reset view
            </button>
          </div>
        </DrawingSheet>
        <figcaption className="label-mono mt-3 text-graphite">
          <span className="text-ink">FIG. 2</span>
          <span className="whitespace-pre">{"  "}</span>
          <span className="normal-case tracking-normal">{droneModel.documentName}, Fusion 360</span>
        </figcaption>
      </figure>
    </SelectionProvider>
  );
}
