// Step B: convert the Fusion 360 OBJ export into an optimized GLB.
// Usage: npm run model:build
// Output: public/models/drone.glb (meshopt compressed, one named node per part)
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import obj2gltf from "obj2gltf";
import { Document, NodeIO } from "@gltf-transform/core";
import { ALL_EXTENSIONS } from "@gltf-transform/extensions";
import { dedup, weld, quantize, reorder, prune, simplify } from "@gltf-transform/functions";
import { MeshoptEncoder, MeshoptDecoder, MeshoptSimplifier } from "meshoptimizer";
import { findSourceFiles, loadObj } from "./inspect-model.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "..");
const srcDir = path.join(root, "assets-src", "drone");
const outFile = path.join(root, "public", "models", "drone.glb");

/** "Body1:3" -> "Body1_3", "Main Plate" -> "Main_Plate". Safe for three.js node lookup. */
export const cleanNodeName = (raw) => raw.trim().replace(/[^A-Za-z0-9_-]+/g, "_").replace(/^_+|_+$/g, "");

async function main() {
  const { obj, mtl } = findSourceFiles();

  // 1. Copy to safe file names and fix the mtllib line.
  const safeObj = path.join(srcDir, "drone.obj");
  const safeMtl = path.join(srcDir, "drone.mtl");
  if (path.basename(obj) !== "drone.obj") {
    const text = fs.readFileSync(obj, "utf8").replace(/^mtllib .*$/m, "mtllib drone.mtl");
    fs.writeFileSync(safeObj, text);
  }
  if (mtl && path.basename(mtl) !== "drone.mtl") fs.copyFileSync(mtl, safeMtl);

  // Expected part list from OBJLoader (one mesh per OBJ group).
  const group = loadObj(safeObj);
  const objParts = [];
  group.traverse((o) => o.isMesh && objParts.push(o));
  const expected = objParts.length;
  let totalTris = 0;
  for (const m of objParts) totalTris += m.geometry.attributes.position.count / 3;
  console.log(`OBJ parts: ${expected}, triangles: ${totalTris}`);

  await MeshoptEncoder.ready;
  await MeshoptDecoder.ready;
  const io = new NodeIO()
    .registerExtensions(ALL_EXTENSIONS)
    .registerDependencies({ "meshopt.encoder": MeshoptEncoder, "meshopt.decoder": MeshoptDecoder });

  // 2. Convert with obj2gltf.
  let doc;
  try {
    const glb = await obj2gltf(safeObj, { binary: true, separate: false });
    doc = await io.readBinary(new Uint8Array(glb));
    const meshNodes = doc.getRoot().listNodes().filter((n) => n.getMesh());
    console.log(`obj2gltf produced ${meshNodes.length} mesh nodes`);
    if (meshNodes.length !== expected) {
      console.log("Node count does not match the OBJ part count. Building the GLB from OBJLoader instead.");
      doc = null;
    }
  } catch (err) {
    console.log("obj2gltf failed, building from OBJLoader instead:", err.message);
    doc = null;
  }
  if (!doc) doc = buildFromObjLoader(objParts);

  // Clean node names, keep the raw Fusion name in extras.
  const used = new Set();
  for (const n of doc.getRoot().listNodes()) {
    if (!n.getMesh()) continue;
    const raw = n.getName() || n.getMesh().getName() || "part";
    let name = cleanNodeName(raw);
    while (used.has(name)) name += "_x";
    used.add(name);
    n.setName(name);
    n.getMesh().setName(name);
    n.setExtras({ ...n.getExtras(), rawName: raw });
  }

  // The site materials are untextured, so UVs are dead weight.
  for (const mesh of doc.getRoot().listMeshes())
    for (const prim of mesh.listPrimitives()) for (const sem of prim.listSemantics()) if (sem.startsWith("TEXCOORD")) prim.setAttribute(sem, null);

  // 3. Optimize. No join(), no flatten(), no instance(): every part stays its own node.
  const transforms = [dedup(), weld()];
  if (totalTris > 300_000) {
    await MeshoptSimplifier.ready;
    // gentle simplify, error bound keeps small parts intact
    transforms.push(simplify({ simplifier: MeshoptSimplifier, ratio: 0.5, error: 0.0005, lockBorder: true }));
  }
  transforms.push(
    quantize({ quantizePosition: 14, quantizeNormal: 10 }),
    reorder({ encoder: MeshoptEncoder }),
    prune({ keepLeaves: true, keepAttributes: false }),
  );
  await doc.transform(...transforms);

  const ext = doc.createExtension((await import("@gltf-transform/extensions")).EXTMeshoptCompression).setRequired(true);
  ext.setEncoderOptions({ method: "filter" });

  // Verify part count survived.
  const finalNodes = doc.getRoot().listNodes().filter((n) => n.getMesh());
  console.log(`Final mesh nodes: ${finalNodes.length} (expected ${expected})`);
  if (finalNodes.length !== expected) throw new Error("Part count changed during optimization. Aborting.");

  fs.mkdirSync(path.dirname(outFile), { recursive: true });
  await io.write(outFile, doc);
  const kb = fs.statSync(outFile).size / 1024;
  console.log(`Wrote public/models/drone.glb (${kb.toFixed(0)} KB)`);
  console.log("Node names:\n  " + finalNodes.map((n) => `${n.getName()}  <-  ${n.getExtras().rawName}`).join("\n  "));
  if (kb > 2048) console.warn("WARNING: GLB is over 2 MB.");
}

/** Fallback: one glTF node per OBJ group, geometry copied straight from OBJLoader. */
function buildFromObjLoader(objParts) {
  const doc = new Document();
  const buffer = doc.createBuffer();
  const scene = doc.createScene("Drone");
  const mats = new Map();
  const getMat = (name) => {
    if (!mats.has(name)) mats.set(name, doc.createMaterial(name));
    return mats.get(name);
  };
  for (const m of objParts) {
    const g = m.geometry;
    const mesh = doc.createMesh(m.name);
    const materials = Array.isArray(m.material) ? m.material : [m.material];
    const groups = g.groups.length ? g.groups : [{ start: 0, count: g.attributes.position.count, materialIndex: 0 }];
    for (const grp of groups) {
      const pos = g.attributes.position.array.slice(grp.start * 3, (grp.start + grp.count) * 3);
      const prim = doc
        .createPrimitive()
        .setAttribute("POSITION", doc.createAccessor().setType("VEC3").setArray(new Float32Array(pos)).setBuffer(buffer))
        .setMaterial(getMat(materials[grp.materialIndex ?? 0]?.name || "default"));
      if (g.attributes.normal) {
        const nrm = g.attributes.normal.array.slice(grp.start * 3, (grp.start + grp.count) * 3);
        prim.setAttribute("NORMAL", doc.createAccessor().setType("VEC3").setArray(new Float32Array(nrm)).setBuffer(buffer));
      }
      mesh.addPrimitive(prim);
    }
    scene.addChild(doc.createNode(m.name).setMesh(mesh));
  }
  return doc;
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
