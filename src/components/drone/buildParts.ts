import * as THREE from "three";
import { droneModel, type AddedParts, type DronePart } from "@/content/site";
import { matKeyForCadMaterial } from "./materials";
import type { PartDef, Stage } from "./types";

const UP = new THREE.Vector3(0, 1, 0);

function matchPart(name: string, parts: DronePart[]): DronePart | undefined {
  return parts.find((p) =>
    p.match.some((m) => (m.endsWith("*") ? name.startsWith(m.slice(0, -1)) : m === name)),
  );
}

/** Explode displacement (mm) for a part centred at `c`, relative to the assembly centre at the origin. */
// Explode layers (mm). Parts above the centre go up, below go down, with the vertical
// part weighted ~2x so the view reads as a clean stack. Tuned for the CAD frame
// (~500 mm prop tip to prop tip); smaller models pass a scale below 1.
const LAYER: Partial<Record<Stage, number>> = { top: 110, fc: 55, motor: 150, battery: 215, prop: 260 };

function explodeVector(c: THREE.Vector3, stage: Stage, mode: DronePart["explode"], longAxis?: THREE.Vector3, s = 1): THREE.Vector3 {
  if (stage === "prop" || stage === "motor") return new THREE.Vector3(c.x * 0.12, LAYER[stage]!, c.z * 0.12).multiplyScalar(s);
  if (longAxis) {
    // screws travel along their own long axis
    let sign = mode === "up" ? 1 : mode === "down" ? -1 : Math.sign(c.y) || 1;
    if (longAxis.y < 0) sign *= -1;
    const dist = sign > 0 ? 70 + Math.abs(c.y) * 2.5 : 55 + Math.abs(c.y) * 3.5;
    return longAxis.clone().multiplyScalar(sign * dist * s);
  }
  if (LAYER[stage] && mode !== "down") return new THREE.Vector3(c.x * 0.1, LAYER[stage]!, c.z * 0.1).multiplyScalar(s);
  // plates below the centre drop in order of depth; radial spread kept small
  const v = new THREE.Vector3(c.x * 0.15, c.y * 2, c.z * 0.15);
  if (mode === "up") v.y = Math.abs(v.y) + 40;
  if (mode === "down") v.y = -Math.abs(v.y) - 30;
  if (v.length() < 4) v.copy(UP).multiplyScalar(20);
  const dist = Math.abs(c.y) * 3.6 + 6;
  return v.normalize().multiplyScalar(dist * s);
}

/** Normalising transform: Fusion units -> mm, thinnest axis -> Y, centred on the origin. */
export function normaliseMatrix(box: THREE.Box3) {
  const size = box.getSize(new THREE.Vector3());
  const maxDim = Math.max(size.x, size.y, size.z);
  const toMm = maxDim > 50 ? 1 : maxDim > 5 ? 10 : 1000;
  const dims: ["x" | "y" | "z", number][] = [["x", size.x], ["y", size.y], ["z", size.z]];
  dims.sort((a, b) => a[1] - b[1]);
  const up = dims[0][0];
  const rot = new THREE.Matrix4();
  if (up === "z") rot.set(1, 0, 0, 0, 0, 0, 1, 0, 0, -1, 0, 0, 0, 0, 0, 1);
  else if (up === "x") rot.set(0, 1, 0, 0, 1, 0, 0, 0, 0, 0, -1, 0, 0, 0, 0, 1);
  const m = new THREE.Matrix4().makeScale(toMm, toMm, toMm).premultiply(rot);
  const b2 = box.clone().applyMatrix4(m);
  const c = b2.getCenter(new THREE.Vector3());
  m.premultiply(new THREE.Matrix4().makeTranslation(-c.x, -c.y, -c.z));
  return m;
}

/** Float copy of a (possibly quantized) geometry with a matrix baked in. */
function bake(src: THREE.BufferGeometry, matrix: THREE.Matrix4) {
  const g = new THREE.BufferGeometry();
  const p = src.attributes.position;
  const pos = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) {
    pos[i * 3] = p.getX(i);
    pos[i * 3 + 1] = p.getY(i);
    pos[i * 3 + 2] = p.getZ(i);
  }
  g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  const n = src.attributes.normal;
  if (n) {
    // keep the CAD's own normals so flat faces stay crisp
    const nrm = new Float32Array(n.count * 3);
    for (let i = 0; i < n.count; i++) {
      nrm[i * 3] = n.getX(i);
      nrm[i * 3 + 1] = n.getY(i);
      nrm[i * 3 + 2] = n.getZ(i);
    }
    g.setAttribute("normal", new THREE.BufferAttribute(nrm, 3));
  }
  if (src.index) g.setIndex(Array.from(src.index.array as ArrayLike<number>));
  g.applyMatrix4(matrix);
  if (!n) g.computeVertexNormals();
  else g.normalizeNormals();
  g.computeBoundingBox();
  g.computeBoundingSphere();
  return g;
}

const cache = new WeakMap<THREE.Object3D, { parts: PartDef[]; height: number; bottom: number }>();

/** Turns the loaded GLB scene into animated part definitions (memoised per scene). */
export function buildCadParts(scene: THREE.Object3D) {
  const hit = cache.get(scene);
  if (hit) return hit;
  scene.updateMatrixWorld(true);
  const meshes: THREE.Mesh[] = [];
  scene.traverse((o) => (o as THREE.Mesh).isMesh && meshes.push(o as THREE.Mesh));
  const box = new THREE.Box3().setFromObject(scene);
  const norm = normaliseMatrix(box);
  const cfg = droneModel.parts;
  const parts: PartDef[] = [];
  const all = new THREE.Box3();

  for (const mesh of meshes) {
    // multi-material nodes load as a Group of meshes; use the node name
    const name = mesh.parent && mesh.parent !== scene && !(mesh.parent as THREE.Mesh).isMesh && mesh.parent.name ? mesh.parent.name : mesh.name;
    const cfgPart = matchPart(name, cfg);
    const groupId = cfgPart?.id ?? "hardware";
    const stage: Stage = cfgPart?.stage ?? "screw";
    const world = new THREE.Matrix4().multiplyMatrices(norm, mesh.matrixWorld);
    const g = bake(mesh.geometry, world);
    const center = g.boundingBox!.getCenter(new THREE.Vector3());
    g.translate(-center.x, -center.y, -center.z);
    g.computeBoundingBox();
    all.union(g.boundingBox!.clone().translate(center));

    const tris = (g.index ? g.index.count : g.attributes.position.count) / 3;
    let threshold = cfgPart?.edgeThreshold ?? 25;
    if (tris > 20000) threshold = Math.max(threshold, 60);
    const edges = threshold > 0 && tris < 60000 ? new THREE.EdgesGeometry(g, threshold) : null;

    const size = g.boundingBox!.getSize(new THREE.Vector3());
    const isScrew = stage === "screw";
    let longAxis: THREE.Vector3 | undefined;
    if (isScrew) {
      longAxis = size.y >= size.x && size.y >= size.z ? new THREE.Vector3(0, 1, 0) : size.x >= size.z ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 0, 1);
    }
    const material = Array.isArray(mesh.material) ? mesh.material[0] : mesh.material;
    parts.push({
      key: mesh.uuid,
      groupId,
      stage,
      center,
      dir: explodeVector(center, stage, cfgPart?.explode, longAxis),
      twistAxis: longAxis,
      twistTurns: isScrew ? 3 : 0,
      label: cfgPart?.label,
      content: { type: "mesh", geometry: g, edges, mat: matKeyForCadMaterial(material?.name) },
    });
  }
  const result = { parts, height: all.max.y - all.min.y, bottom: all.min.y };
  cache.set(scene, result);
  return result;
}

/** Motors, props, FC, camera, antenna, battery placed from site.ts numbers. */
export function buildAddedParts(a: AddedParts): PartDef[] {
  const out: PartDef[] = [];
  const r = Math.max(...a.motorPositions.map((p) => Math.hypot(p[0], p[2])));
  const k = (2 * r + a.propDiameter) / 500;
  const v = (p: [number, number, number]) => new THREE.Vector3(...p);
  a.motorPositions.forEach((p, i) => {
    const c = v(p);
    // CW / CCW alternate diagonally
    const cw = (c.x > 0) === (c.z > 0);
    out.push({
      key: `motor-${i}`,
      groupId: "motor",
      stage: "motor",
      center: c,
      dir: explodeVector(c, "motor", "up", undefined, k),
      twistAxis: new THREE.Vector3(0, 1, 0),
      twistTurns: 0.25,
      content: { type: "added", kind: "motor", cw },
    });
    const pc = c.clone().add(new THREE.Vector3(0, a.motorHeight + 1, 0));
    out.push({
      key: `prop-${i}`,
      groupId: "prop",
      stage: "prop",
      center: pc,
      dir: explodeVector(pc, "prop", "up", undefined, k),
      content: { type: "added", kind: "prop", cw },
    });
  });
  const fc = v(a.fcCenter);
  out.push({ key: "fc", groupId: "fc", stage: "fc", center: fc, dir: explodeVector(fc, "fc", "up", undefined, k), content: { type: "added", kind: "fc" } });
  const cam = v(a.cameraPosition);
  out.push({ key: "camera", groupId: "camera", stage: "camera", center: cam, dir: new THREE.Vector3(0, 40, 90).multiplyScalar(k), content: { type: "added", kind: "camera" } });
  const ant = v(a.antennaPosition);
  out.push({ key: "antenna", groupId: "camera", stage: "camera", center: ant, dir: new THREE.Vector3(0, 150, -70).multiplyScalar(k), content: { type: "added", kind: "antenna" } });
  const bat = v(a.batteryPosition);
  out.push({ key: "battery", groupId: "battery", stage: "battery", center: bat, dir: explodeVector(bat, "battery", "up", undefined, k), content: { type: "added", kind: "battery" } });
  return out;
}
