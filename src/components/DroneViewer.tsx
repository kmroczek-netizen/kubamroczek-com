"use client";

import dynamic from "next/dynamic";
import { useCallback, useState, type RefObject } from "react";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import { useReducedMotion } from "./useReducedMotion";

const Canvas3D = dynamic(() => import("./drone/DroneViewerCanvas"), { ssr: false, loading: () => null });

type Props = {
  mode: "hero" | "inspect";
  explode: RefObject<number>;
  controlsRef?: RefObject<OrbitControlsImpl | null>;
  className?: string;
};

/**
 * Shared 3D drone viewer for the hero and the project page.
 * The WebGL canvas loads on the client only; until it is ready the drafting grid
 * and a status line show instead.
 */
export function DroneViewer({ mode, explode, controlsRef, className = "" }: Props) {
  const reduced = useReducedMotion();
  const [ready, setReady] = useState(false);
  const onReady = useCallback(() => setReady(true), []);
  return (
    <div className={`relative h-full w-full ${className}`}>
      <Canvas3D
        mode={mode}
        explode={explode}
        reduced={reduced}
        onReady={onReady}
        controlsRef={controlsRef}
        ariaLabel="Interactive 3D model of Kuba's FPV drone, built from the Fusion 360 assembly. Drag to rotate."
      />
      {!ready && (
        <p className="label-mono pointer-events-none absolute left-4 top-4 text-graphite" role="status">
          Regenerating model...
        </p>
      )}
    </div>
  );
}
