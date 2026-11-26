/**
 * Fallback drone, used only if the GLB is missing or fails to load.
 * A 2-inch quad: X-frame bottom plate (~95 mm motor-to-motor diagonal),
 * top plate 18 mm above, 4 aluminium standoffs. Millimetres, Y up, centred.
 */
import * as THREE from "three";
import type { AddedParts } from "@/content/site";
import type { PartDef } from "./types";

const PLATE = 2;
const GAP = 18;
const MOTOR_R = 47.5; // half of the 95 mm diagonal

function xFrame() {
  const s = new THREE.Shape();
  const armW = 7;
  const pad = 7.5;
  // centre square
  s.moveTo(-13, -13);
  s.lineTo(13, -13);
  s.lineTo(13, 13);
  s.lineTo(-13, 13);
  s.closePath();
  const g1 = new THREE.ExtrudeGeometry(s, { depth: PLATE, bevelEnabled: false });
  const geoms: THREE.BufferGeometry[] = [g1];
  for (let i = 0; i < 4; i++) {
    const a = Math.PI / 4 + (i * Math.PI) / 2;
    const arm = new THREE.Shape();
    arm.moveTo(0, -armW / 2);
    arm.lineTo(MOTOR_R, -armW / 2);
    arm.absarc(MOTOR_R, 0, pad, -Math.PI / 2, Math.PI / 2, false);
    arm.lineTo(0, armW / 2);
    arm.closePath();
    const g = new THREE.ExtrudeGeometry(arm, { depth: PLATE, bevelEnabled: false, curveSegments: 16 });
    g.rotateZ(a);
    geoms.push(g);
  }
  // merge by hand (positions only, non-indexed)
  const merged = mergeNonIndexed(geoms);
  merged.rotateX(-Math.PI / 2);
  merged.translate(0, -PLATE / 2, 0);
  return merged;
}

function mergeNonIndexed(list: THREE.BufferGeometry[]) {
  const arrays = list.map((g) => (g.index ? g.toNonIndexed() : g).attributes.position.array as Float32Array);
  const total = arrays.reduce((n, a) => n + a.length, 0);
  const out = new Float32Array(total);
  let o = 0;
  for (const a of arrays) {
    out.set(a, o);
    o += a.length;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(out, 3));
  g.computeVertexNormals();
  return g;
}

function mesh(key: string, groupId: string, stage: PartDef["stage"], geometry: THREE.BufferGeometry, center: THREE.Vector3, dir: THREE.Vector3, mat: "carbon" | "aluminum" | "steel"): PartDef {
  geometry.computeBoundingBox();
  return { key, groupId, stage, center, dir, content: { type: "mesh", geometry, edges: new THREE.EdgesGeometry(geometry, 25), mat } };
}

export function buildProceduralParts(): { parts: PartDef[]; added: AddedParts } {
  const bottomY = -GAP / 2 - PLATE / 2;
  const topY = GAP / 2 + PLATE / 2;
  const parts: PartDef[] = [
    mesh("p-bottom", "arms", "bottom", xFrame(), new THREE.Vector3(0, bottomY, 0), new THREE.Vector3(0, -40, 0), "carbon"),
    mesh("p-top", "top-plate", "top", new THREE.BoxGeometry(30, PLATE, 40), new THREE.Vector3(0, topY, 0), new THREE.Vector3(0, 60, 0), "carbon"),
  ];
  const so = new THREE.CylinderGeometry(1.6, 1.6, GAP, 6);
  [
    [-11, -11],
    [11, -11],
    [-11, 11],
    [11, 11],
  ].forEach(([x, z], i) =>
    parts.push(mesh(`p-so-${i}`, "screws", "standoff", so.clone(), new THREE.Vector3(x, 0, z), new THREE.Vector3(x * 0.6, 18, z * 0.6), "aluminum")),
  );
  const d = MOTOR_R / Math.SQRT2;
  const added: AddedParts = {
    motorPositions: [
      [d, bottomY + PLATE / 2, d],
      [-d, bottomY + PLATE / 2, d],
      [d, bottomY + PLATE / 2, -d],
      [-d, bottomY + PLATE / 2, -d],
    ],
    motorDiameter: 11,
    motorHeight: 8,
    propDiameter: 51,
    fcCenter: [0, bottomY + 5, 0],
    fcSize: [26, 1.6, 26],
    cameraPosition: [0, 0, 19],
    cameraScale: 1,
    antennaPosition: [0, topY + 1, -17],
    antennaScale: 0.8,
    batteryPosition: [0, topY + PLATE / 2, 0],
    batterySize: [12, 7, 38],
  };
  return { parts, added };
}
