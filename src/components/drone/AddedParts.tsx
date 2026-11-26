"use client";

/**
 * Code-built parts that are not in the Fusion 360 export (motors, props, electronics).
 * All dimensions in millimetres. Each component is centred on its own origin;
 * DroneModel positions and animates it.
 */
import { useFrame } from "@react-three/fiber";
import { useRef, type ReactNode } from "react";
import * as THREE from "three";
import { getMaterials, type MatKey } from "./materials";
import type { AnimState } from "./types";

const EDGE_THRESHOLD = 25;
const edgeCache = new WeakMap<THREE.BufferGeometry, THREE.EdgesGeometry>();
function edgesFor(g: THREE.BufferGeometry, threshold = EDGE_THRESHOLD) {
  let e = edgeCache.get(g);
  if (!e) {
    e = new THREE.EdgesGeometry(g, threshold);
    edgeCache.set(g, e);
  }
  return e;
}

/** A mesh with CAD-style edge lines and highlight support. */
export function Body({
  geometry,
  mat,
  hi,
  position,
  rotation,
  edges = true,
}: {
  geometry: THREE.BufferGeometry;
  mat: MatKey;
  hi: boolean;
  position?: [number, number, number];
  rotation?: [number, number, number];
  edges?: boolean;
}) {
  const m = getMaterials();
  return (
    <mesh geometry={geometry} material={hi ? m.hi[mat] : m.base[mat]} position={position} rotation={rotation}>
      {edges && <lineSegments geometry={edgesFor(geometry)} material={hi ? m.edgeHi : m.edge} raycast={() => null} />}
    </mesh>
  );
}

/* ---------------- shared geometries (built once) ---------------- */

const geo = {
  cyl: (r: number, h: number, seg = 32) => new THREE.CylinderGeometry(r, r, h, seg),
  box: (x: number, y: number, z: number) => new THREE.BoxGeometry(x, y, z),
};

let motorGeo: ReturnType<typeof buildMotorGeo> | null = null;
const getMotorGeo = (d: number, h: number) => (motorGeo ??= buildMotorGeo(d, h));
function buildMotorGeo(d: number, h: number) {
  const r = d / 2;
  const baseH = h * 0.28;
  const bellH = h * 0.62;
  return {
    base: geo.cyl(r * 0.92, baseH),
    bell: geo.cyl(r, bellH),
    ring: geo.cyl(r * 1.02, h * 0.08),
    shaft: geo.cyl(0.75, h * 0.35, 12),
    baseH,
    bellH,
  };
}

/** Brushless outrunner: base + bell + silver ring + shaft. Origin = bottom centre. */
export function Motor({ hi, diameter, height }: { hi: boolean; diameter: number; height: number }) {
  const g = getMotorGeo(diameter, height);
  return (
    <group>
      <Body geometry={g.base} mat="anodized" hi={hi} position={[0, g.baseH / 2, 0]} />
      <Body geometry={g.bell} mat="anodized" hi={hi} position={[0, g.baseH + g.bellH / 2, 0]} />
      <Body geometry={g.ring} mat="silver" hi={hi} position={[0, g.baseH + g.bellH - height * 0.04, 0]} />
      <Body geometry={g.shaft} mat="silver" hi={hi} position={[0, g.baseH + g.bellH + height * 0.12, 0]} edges={false} />
    </group>
  );
}

/* ---------------- propeller ---------------- */

let propGeo: { blade: THREE.BufferGeometry; hub: THREE.BufferGeometry; disc: THREE.BufferGeometry } | null = null;
const getPropGeo = (d: number) => (propGeo ??= buildPropGeo(d));
function buildPropGeo(diameter: number) {
  const R = diameter / 2;
  const s = new THREE.Shape();
  // blade outline in the XZ plane (drawn in XY, rotated later): root at hub, rounded tip
  s.moveTo(2.2, -1.6);
  s.bezierCurveTo(R * 0.45, -3.4, R * 0.85, -3.6, R * 0.97, -1.6);
  s.quadraticCurveTo(R * 1.02, 0.2, R * 0.9, 1.4);
  s.bezierCurveTo(R * 0.6, 2.2, R * 0.3, 2.0, 2.2, 1.4);
  s.closePath();
  const blade = new THREE.ExtrudeGeometry(s, { depth: 0.45, bevelEnabled: false, curveSegments: 10 });
  blade.translate(0, 0, -0.225);
  blade.rotateX(-Math.PI / 2); // lay flat
  return {
    blade,
    hub: new THREE.CylinderGeometry(2.6, 2.6, 3.2, 24),
    disc: new THREE.CircleGeometry(R, 48).rotateX(-Math.PI / 2),
  };
}

/** Tri-blade 2 in prop. Origin = hub bottom. Spins with the animation state. */
export function Prop({ hi, diameter, cw, anim }: { hi: boolean; diameter: number; cw: boolean; anim: React.RefObject<AnimState> }) {
  const g = getPropGeo(diameter);
  const spin = useRef<THREE.Group>(null);
  const discMat = useRef<THREE.MeshBasicMaterial>(null);
  useFrame((_, dt) => {
    const a = anim.current;
    if (!spin.current || !a) return;
    spin.current.rotation.y += (cw ? -1 : 1) * a.propSpeed * Math.min(dt, 0.05);
    if (discMat.current) discMat.current.opacity = 0.07 * Math.min(1, a.propSpeed / 40);
  });
  const pitch = 0.22 * (cw ? 1 : -1);
  const blades: ReactNode[] = [0, 1, 2].map((i) => (
    <group key={i} rotation={[0, (i * Math.PI * 2) / 3, 0]}>
      <group rotation={[pitch, 0, 0]}>
        <Body geometry={g.blade} mat="prop" hi={hi} edges />
      </group>
    </group>
  ));
  return (
    <group>
      <group ref={spin}>
        <Body geometry={g.hub} mat="prop" hi={hi} position={[0, 1.6, 0]} />
        <group position={[0, 1.8, 0]}>{blades}</group>
      </group>
      <mesh geometry={g.disc} position={[0, 1.8, 0]} raycast={() => null}>
        <meshBasicMaterial ref={discMat} color="#7d838a" transparent opacity={0} depthWrite={false} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}

/* ---------------- electronics ---------------- */

let fcGeo: { board: THREE.BufferGeometry; chip: THREE.BufferGeometry; small: THREE.BufferGeometry; pad: THREE.BufferGeometry } | null = null;

const getFcGeo = (size: [number, number, number]) => (fcGeo ??= { board: geo.box(...size), chip: geo.box(6, 1, 6), small: geo.box(2.2, 0.9, 1.4), pad: geo.box(3, 0.5, 2) });

/** AIO flight controller + ESC board. Origin = board centre. */
export function FlightController({ hi, size }: { hi: boolean; size: [number, number, number] }) {
  const g = getFcGeo(size);
  const top = size[1] / 2;
  const smalls: [number, number][] = [
    [-7, -7], [-7, 7], [7, -7], [7, 7], [0, -9], [0, 9], [-9, 0], [9, 0],
  ];
  return (
    <group>
      <Body geometry={g.board} mat="pcb" hi={hi} />
      <Body geometry={g.chip} mat="component" hi={hi} position={[0, top + 0.5, 0]} />
      {smalls.map(([x, z], i) => (
        <Body key={i} geometry={g.small} mat="component" hi={hi} position={[x, top + 0.45, z]} rotation={[0, i % 2 ? Math.PI / 2 : 0, 0]} edges={false} />
      ))}
      {[-1, 1].map((sx) =>
        [-1, 1].map((sz) => <Body key={`${sx}${sz}`} geometry={g.pad} mat="silver" hi={hi} position={[sx * (size[0] / 2 - 2), top + 0.2, sz * (size[2] / 2 - 2)]} edges={false} />),
      )}
    </group>
  );
}

let camGeo: { body: THREE.BufferGeometry; lens: THREE.BufferGeometry; glass: THREE.BufferGeometry } | null = null;

const getCamGeo = () => (camGeo ??= { body: geo.box(12, 12, 10), lens: geo.cyl(4.2, 6, 28).rotateX(Math.PI / 2), glass: geo.cyl(3, 0.6, 24).rotateX(Math.PI / 2) });

/** FPV camera. Origin = body centre, lens looks along +Z. */
export function FpvCamera({ hi }: { hi: boolean }) {
  const g = getCamGeo();
  return (
    <group>
      <Body geometry={g.body} mat="plastic" hi={hi} />
      <Body geometry={g.lens} mat="plastic" hi={hi} position={[0, 0, 8]} />
      <Body geometry={g.glass} mat="lens" hi={hi} position={[0, 0, 11.1]} edges={false} />
    </group>
  );
}

let antGeo: { mast: THREE.BufferGeometry; tip: THREE.BufferGeometry; base: THREE.BufferGeometry } | null = null;

const getAntGeo = () => (antGeo ??= { mast: geo.cyl(0.6, 22, 10), tip: geo.cyl(1.4, 4, 14), base: geo.box(5, 2, 4) });

/** VTX antenna angled up and back. Origin = base. -Z is "back". */
export function Antenna({ hi }: { hi: boolean }) {
  const g = getAntGeo();
  return (
    <group>
      <Body geometry={g.base} mat="plastic" hi={hi} position={[0, 1, 0]} />
      <group rotation={[-0.75, 0, 0]} position={[0, 2, 0]}>
        <Body geometry={g.mast} mat="plastic" hi={hi} position={[0, 11, 0]} edges={false} />
        <Body geometry={g.tip} mat="plastic" hi={hi} position={[0, 22, 0]} />
      </group>
    </group>
  );
}

let batGeo: { pack: THREE.BufferGeometry; strap: THREE.BufferGeometry; lead: THREE.BufferGeometry } | null = null;

const getBatGeo = (size: [number, number, number]) => (batGeo ??= { pack: geo.box(...size), strap: geo.box(size[0] + 1.2, size[1] + 1.2, 7), lead: geo.box(2.5, 1.6, 6) });

/** Slim 1S LiPo with a strap. Origin = bottom centre, long axis along Z. */
export function Battery({ hi, size }: { hi: boolean; size: [number, number, number] }) {
  const g = getBatGeo(size);
  return (
    <group>
      <Body geometry={g.pack} mat="battery" hi={hi} position={[0, size[1] / 2, 0]} />
      <Body geometry={g.strap} mat="strap" hi={hi} position={[0, size[1] / 2, 0]} />
      <Body geometry={g.lead} mat="component" hi={hi} position={[0, size[1] * 0.4, -size[2] / 2 - 3]} edges={false} />
    </group>
  );
}
