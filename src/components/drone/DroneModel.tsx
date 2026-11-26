"use client";

import { Html, useGLTF } from "@react-three/drei";
import { useFrame, type ThreeEvent } from "@react-three/fiber";
import { useCallback, useEffect, useMemo, useRef, type RefObject } from "react";
import * as THREE from "three";
import { droneModel, hero, type AddedParts } from "@/content/site";
import { useSelection } from "./selection";
import { getMaterials } from "./materials";
import { buildAddedParts, buildCadParts } from "./buildParts";
import { buildProceduralParts } from "./proceduralDrone";
import { Antenna, Battery, FlightController, FpvCamera, Motor, Prop } from "./AddedParts";
import { STAGES, type AnimState, type PartDef } from "./types";

export type ModelProps = {
  mode: "hero" | "inspect";
  explode: RefObject<number>; // 0..1, written by scroll (hero) or the slider (inspect)
  reduced: boolean; // prefers-reduced-motion
  onReady?: () => void;
};

/** Scene size: the drone (motor to motor + one prop) spans this many scene units. */
const SCENE_SPAN = 2;
const STAGE_GAP = 0.15;
const STAGE_DUR = 0.6;
const ASSEMBLY_TIME = (STAGES.length - 1) * STAGE_GAP + STAGE_DUR; // 1.8 s

const easeOut = (x: number) => 1 - Math.pow(1 - x, 3);
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

/** The real CAD model from public/models/drone.glb. */
export function CadDrone(props: ModelProps) {
  const { scene } = useGLTF(droneModel.path ?? "", false, true);
  const { parts, bottom } = useMemo(() => buildCadParts(scene), [scene]);
  const added = droneModel.addedParts;
  const all = useMemo(() => (added ? [...parts, ...buildAddedParts(added)] : parts), [parts, added]);
  return <Assembly {...props} parts={all} added={added} bottom={bottom} />;
}

/** Fallback: fully procedural 2-inch quad. */
export function ProceduralDrone(props: ModelProps) {
  const { parts, added } = useMemo(() => buildProceduralParts(), []);
  const all = useMemo(() => [...parts, ...buildAddedParts(added)], [parts, added]);
  return <Assembly {...props} parts={all} added={added} bottom={-12} />;
}

function Assembly({ mode, explode, reduced, onReady, parts, added, bottom }: ModelProps & { parts: PartDef[]; added: AddedParts | null; bottom: number }) {
  const { active, setHovered } = useSelection();
  const groups = useRef(new Map<string, { g: THREE.Group; def: PartDef }>());
  const callouts = useRef(new Map<string, HTMLDivElement>());
  const lift = useRef<THREE.Group>(null);
  const start = useRef<number | null>(null);
  const liftAmt = useRef(0);
  const anim = useRef<AnimState>({ t: 0, explode: 0, propSpeed: 0, assembled: false });
  const tmpQ = useMemo(() => new THREE.Quaternion(), []);

  // overall scale so every model fills the same scene size
  const scale = useMemo(() => {
    if (!added) return SCENE_SPAN / 300;
    const r = Math.max(...added.motorPositions.map((p) => Math.hypot(p[0], p[2])));
    return SCENE_SPAN / (2 * r + added.propDiameter);
  }, [added]);
  const liftMm = (SCENE_SPAN / scale) * 0.025;
  const riseMm = (SCENE_SPAN / scale) * 0.24;

  useEffect(() => {
    onReady?.();
  }, [onReady]);

  const register = useCallback(
    (def: PartDef) => (g: THREE.Group | null) => {
      if (!g) {
        groups.current.delete(def.key);
        return;
      }
      if (!groups.current.has(def.key)) {
        // start in the exploded position so nothing flashes at the origin
        g.position.copy(def.center);
        if (!reduced) g.position.addScaledVector(def.dir, 1);
      }
      groups.current.set(def.key, { g, def });
    },
    [reduced],
  );

  useFrame((state, dt) => {
    if (start.current === null) start.current = state.clock.elapsedTime;
    const t = reduced ? 99 : state.clock.elapsedTime - start.current;
    const e = clamp01(explode.current ?? 0);
    const a = anim.current;
    a.t = t;
    a.explode = e;
    a.assembled = t >= ASSEMBLY_TIME;

    for (const { g, def } of groups.current.values()) {
      const s = STAGES.indexOf(def.stage);
      const off = 1 - easeOut(clamp01((t - s * STAGE_GAP) / STAGE_DUR));
      const k = Math.max(off, e);
      g.position.copy(def.center).addScaledVector(def.dir, k);
      if (def.twistAxis && def.twistTurns) {
        tmpQ.setFromAxisAngle(def.twistAxis, off * def.twistTurns * Math.PI * 2);
        g.quaternion.copy(tmpQ);
      }
    }

    // spin up, lift, hover (hero only)
    const flying = mode === "hero" && !reduced && a.assembled;
    const targetSpeed = flying ? 42 * (1 - e * 0.6) : 0;
    a.propSpeed += (targetSpeed - a.propSpeed) * Math.min(1, dt * 1.6);
    liftAmt.current += ((flying ? 1 : 0) - liftAmt.current) * Math.min(1, dt * 1.2);
    if (lift.current) {
      const bob = Math.sin(t * 1.7) * 0.25;
      // rise while exploding so parts below the centre never sink through the grid
      lift.current.position.y = -bottom + liftAmt.current * liftMm * (1 + bob) + e * riseMm;
    }

    // callouts fade in halfway through the explode
    const op = clamp01((e - 0.45) / 0.15);
    for (const el of callouts.current.values()) {
      el.style.opacity = String(op);
      el.style.visibility = op > 0.01 ? "visible" : "hidden";
    }
  });

  const over = (id: string) => (ev: ThreeEvent<PointerEvent>) => {
    ev.stopPropagation();
    setHovered(id);
  };
  const out = () => setHovered(null);

  // first part of each group carries the callout
  const calloutFor = useMemo(() => {
    const map = new Map<string, { text: string; i: number }>();
    if (mode !== "hero") return map;
    hero.explodeCallouts.forEach((c, i) => {
      const p = parts.find((x) => x.groupId === c.part);
      if (p && !map.has(p.key)) map.set(p.key, { text: c.text, i });
    });
    return map;
  }, [parts, mode]);

  const m = getMaterials();
  return (
    <group scale={scale} rotation={[0, THREE.MathUtils.degToRad(droneModel.rotationOffsetDeg), 0]}>
      <group ref={lift} position={[0, -bottom, 0]}>
        {parts.map((def) => {
          const hi = active === def.groupId;
          const callout = calloutFor.get(def.key);
          return (
            <group key={def.key} ref={register(def)} onPointerOver={over(def.groupId)} onPointerOut={out}>
              {def.content.type === "mesh" ? (
                <mesh geometry={def.content.geometry} material={hi ? m.hi[def.content.mat] : m.base[def.content.mat]}>
                  {def.content.edges && <lineSegments geometry={def.content.edges} material={hi ? m.edgeHi : m.edge} raycast={() => null} />}
                </mesh>
              ) : (
                <AddedPart kind={def.content.kind} cw={def.content.cw} hi={hi} added={added!} anim={anim} />
              )}
              {callout && (
                <Html zIndexRange={[20, 0]} style={{ pointerEvents: "none" }}>
                  <Callout
                    text={callout.text}
                    side={callout.i % 2 === 0 ? "right" : "left"}
                    rise={28 + (callout.i % 3) * 26}
                    refCb={(el) => {
                      if (el) callouts.current.set(def.key, el);
                      else callouts.current.delete(def.key);
                    }}
                  />
                </Html>
              )}
            </group>
          );
        })}
      </group>
    </group>
  );
}

function AddedPart({ kind, cw, hi, added, anim }: { kind: string; cw?: boolean; hi: boolean; added: AddedParts; anim: RefObject<AnimState> }) {
  switch (kind) {
    case "motor":
      return <Motor hi={hi} diameter={added.motorDiameter} height={added.motorHeight} />;
    case "prop":
      return <Prop hi={hi} diameter={added.propDiameter} cw={!!cw} anim={anim} />;
    case "fc":
      return <FlightController hi={hi} size={added.fcSize} />;
    case "camera":
      return (
        <group scale={added.cameraScale}>
          <FpvCamera hi={hi} />
        </group>
      );
    case "antenna":
      return (
        <group scale={added.antennaScale}>
          <Antenna hi={hi} />
        </group>
      );
    case "battery":
      return <Battery hi={hi} size={added.batterySize} />;
    default:
      return null;
  }
}

/** Leader line + mono label, drawn in HTML so it stays crisp and readable. */
function Callout({ text, side, rise, refCb }: { text: string; side: "left" | "right"; rise: number; refCb: (el: HTMLDivElement | null) => void }) {
  const right = side === "right";
  const w = 72;
  const h = rise + 2;
  return (
    <div ref={refCb} className="relative" style={{ opacity: 0, visibility: "hidden", transition: "none" }}>
      <svg width={w} height={h} className="absolute text-ink" style={{ left: right ? 0 : -w, top: -h + 2 }} aria-hidden>
        <circle cx={right ? 2 : w - 2} cy={h - 2} r={2} fill="currentColor" />
        <path d={right ? `M2 ${h - 2} L${rise * 0.7} 1 L${w} 1` : `M${w - 2} ${h - 2} L${w - rise * 0.7} 1 L0 1`} fill="none" stroke="currentColor" strokeWidth="1" />
      </svg>
      <span
        className="absolute whitespace-nowrap border border-ink bg-panel px-2 py-1 font-mono text-[11px] uppercase tracking-wider text-ink"
        style={right ? { left: w, top: -h - 11 } : { right: w, top: -h - 11 }}
      >
        {text}
      </span>
    </div>
  );
}

if (droneModel.path) useGLTF.preload(droneModel.path, false, true);
