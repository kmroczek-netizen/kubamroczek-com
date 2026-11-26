// Step A: inspect the Fusion 360 OBJ export before building anything.
// Usage: node scripts/inspect-model.mjs
// Prints a report and saves it to scripts/model-report.txt
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as THREE from "three";
import { OBJLoader } from "three/examples/jsm/loaders/OBJLoader.js";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "..");
const srcDir = path.join(root, "assets-src", "drone");

export function findSourceFiles() {
  const files = fs.readdirSync(srcDir);
  const obj = files.find((f) => f.toLowerCase().endsWith(".obj") && f !== "drone.obj") ?? files.find((f) => f.toLowerCase().endsWith(".obj"));
  const mtl = files.find((f) => f.toLowerCase().endsWith(".mtl") && f !== "drone.mtl") ?? files.find((f) => f.toLowerCase().endsWith(".mtl"));
  if (!obj) throw new Error(`No .obj found in ${srcDir}`);
  return { obj: path.join(srcDir, obj), mtl: mtl ? path.join(srcDir, mtl) : null };
}

export function loadObj(file) {
  const text = fs.readFileSync(file, "utf8");
  return new OBJLoader().parse(text);
}

const fmt = (n) => n.toFixed(3);
const v3 = (v) => `(${fmt(v.x)}, ${fmt(v.y)}, ${fmt(v.z)})`;

function run() {
  const { obj, mtl } = findSourceFiles();
  const group = loadObj(obj);
  const lines = [];
  const log = (s = "") => {
    lines.push(s);
    console.log(s);
  };

  log(`MODEL REPORT  ${new Date().toISOString()}`);
  log(`OBJ: ${path.basename(obj)}  (${(fs.statSync(obj).size / 1e6).toFixed(1)} MB)`);
  log(`MTL: ${mtl ? path.basename(mtl) : "none"}`);
  log("");

  const overall = new THREE.Box3();
  let totalTris = 0;
  const parts = [];
  group.traverse((o) => {
    if (!o.isMesh) return;
    const g = o.geometry;
    g.computeBoundingBox();
    const tris = g.index ? g.index.count / 3 : g.attributes.position.count / 3;
    const mats = (Array.isArray(o.material) ? o.material : [o.material]).map((m) => m.name);
    const box = g.boundingBox.clone();
    overall.union(box);
    totalTris += tris;
    parts.push({ name: o.name, mats, tris, box, mesh: o });
  });

  log(`PARTS (${parts.length} meshes)`);
  log("name".padEnd(16) + "material".padEnd(34) + "tris".padStart(8) + "   size (x, y, z)            center");
  for (const p of parts) {
    const size = p.box.getSize(new THREE.Vector3());
    const c = p.box.getCenter(new THREE.Vector3());
    log(p.name.padEnd(16) + [...new Set(p.mats)].join("+").padEnd(34) + String(p.tris).padStart(8) + "   " + v3(size).padEnd(26) + v3(c));
  }
  log("");
  const size = overall.getSize(new THREE.Vector3());
  log(`TOTAL TRIANGLES: ${totalTris}`);
  log(`OVERALL BOX min ${v3(overall.min)} max ${v3(overall.max)}`);
  log(`OVERALL SIZE ${v3(size)}`);
  const maxDim = Math.max(size.x, size.y, size.z);
  const units = maxDim > 50 ? "mm" : maxDim > 5 ? "cm" : "m";
  const toMm = units === "mm" ? 1 : units === "cm" ? 10 : 1000;
  log(`MAX DIMENSION ${fmt(maxDim)}  -> likely units: ${units} (x${toMm} to mm)`);
  const dims = [
    ["x", size.x],
    ["y", size.y],
    ["z", size.z],
  ].sort((a, b) => a[1] - b[1]);
  const up = dims[0][0];
  log(`UP AXIS (thinnest dimension): ${up}`);
  log("");

  // Materials summary
  const byMat = {};
  for (const p of parts) for (const m of new Set(p.mats)) (byMat[m] ??= []).push(p.name);
  log("MATERIALS");
  for (const [m, names] of Object.entries(byMat)) log(`  ${m}: ${names.length} parts`);
  log("");

  // Step D helper: motor mount centres from the largest-footprint carbon part.
  // Convert to Y-up mm space (same transform the viewer uses, before centering).
  const center = overall.getCenter(new THREE.Vector3());
  const toYUp = (x, y, z) => {
    // returns [h1, up, h2] in mm, relative to overall centre
    const d = { x: (x - center.x) * toMm, y: (y - center.y) * toMm, z: (z - center.z) * toMm };
    if (up === "y") return [d.x, d.y, d.z];
    if (up === "z") return [d.x, d.z, -d.y];
    return [d.y, d.x, d.z];
  };
  const carbon = parts.filter((p) => p.mats.some((m) => /carbon/i.test(m)));
  const footprint = (p) => {
    const s = p.box.getSize(new THREE.Vector3());
    const h = ["x", "y", "z"].filter((a) => a !== up);
    return s[h[0]] * s[h[1]];
  };
  carbon.sort((a, b) => footprint(b) - footprint(a));
  log("CARBON PARTS BY FOOTPRINT: " + carbon.map((p) => p.name).join(", "));
  const plate = carbon[0];
  if (plate) {
    const pos = plate.mesh.geometry.attributes.position;
    const pts = [];
    let topY = -Infinity;
    for (let i = 0; i < pos.count; i++) {
      const q = toYUp(pos.getX(i), pos.getY(i), pos.getZ(i));
      pts.push(q);
      topY = Math.max(topY, q[1]);
    }
    let pcx = 0, pcz = 0;
    for (const q of pts) { pcx += q[0]; pcz += q[2]; }
    pcx /= pts.length; pcz /= pts.length;
    const quads = [[], [], [], []];
    for (const q of pts) {
      const dx = q[0] - pcx, dz = q[2] - pcz;
      quads[(dx >= 0 ? 0 : 1) + (dz >= 0 ? 0 : 2)].push({ q, d: Math.hypot(dx, dz) });
    }
    log(`MOTOR MOUNT ESTIMATE from "${plate.name}" (mm, Y-up, relative to overall centre), plate top y=${fmt(topY)}`);
    for (const list of quads) {
      if (!list.length) continue;
      const maxD = Math.max(...list.map((e) => e.d));
      // pad region: vertices within ~12 mm of the tip; centroid of that ring ~ pad centre
      const near = list.filter((e) => e.d > maxD - 12);
      const c = near.reduce((a, e) => [a[0] + e.q[0], a[1] + e.q[1], a[2] + e.q[2]], [0, 0, 0]).map((v) => v / near.length);
      const cTop = near.reduce((m, e) => Math.max(m, e.q[1]), -Infinity);
      log(`  tip dist ${fmt(maxD)}  pad centre ~ [${fmt(c[0])}, ${fmt(cTop)}, ${fmt(c[2])}]  (${near.length} verts)`);
    }
  }

  // Per-part centres in Y-up mm (for added-part placement)
  log("");
  log("PART CENTRES (mm, Y-up, relative to overall centre)");
  for (const p of parts) {
    const c = p.box.getCenter(new THREE.Vector3());
    const s = p.box.getSize(new THREE.Vector3());
    const cc = toYUp(c.x, c.y, c.z);
    const ss = up === "y" ? [s.x, s.y, s.z] : up === "z" ? [s.x, s.z, s.y] : [s.y, s.x, s.z];
    log(`  ${p.name.padEnd(16)} c=[${cc.map(fmt).join(", ")}]  size=[${ss.map((v) => fmt(v * toMm)).join(", ")}]`);
  }

  fs.writeFileSync(path.join(here, "model-report.txt"), lines.join("\n") + "\n");
  console.log("\nSaved scripts/model-report.txt");
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) run();
