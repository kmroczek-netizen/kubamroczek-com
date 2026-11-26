import * as THREE from "three";

export const COLORS = {
  ink: "#121314",
  blue: "#1D3BD1",
  carbon: "#1B1C1E",
  steel: "#A7AAAE",
  aluminum: "#B9BDC2",
  anodized: "#2E3135",
  silver: "#C9CCCF",
  pcb: "#15181A",
  component: "#3A3E44",
  plastic: "#17181A",
  prop: "#9AA0A6",
  battery: "#3B4048",
  strap: "#0E0F10",
  lens: "#0B0C0E",
  copper: "#B87333",
};

export type MatKey = "carbon" | "steel" | "aluminum" | "anodized" | "silver" | "pcb" | "component" | "plastic" | "prop" | "battery" | "strap" | "lens";

type MatSet = Record<MatKey, THREE.MeshStandardMaterial>;

function make(key: MatKey): THREE.MeshStandardMaterial {
  switch (key) {
    case "carbon":
      return new THREE.MeshStandardMaterial({ color: COLORS.carbon, roughness: 0.6, metalness: 0.15 });
    case "steel":
      return new THREE.MeshStandardMaterial({ color: COLORS.steel, roughness: 0.35, metalness: 0.8 });
    case "aluminum":
      return new THREE.MeshStandardMaterial({ color: COLORS.aluminum, roughness: 0.4, metalness: 0.75 });
    case "anodized":
      return new THREE.MeshStandardMaterial({ color: COLORS.anodized, roughness: 0.42, metalness: 0.6 });
    case "silver":
      return new THREE.MeshStandardMaterial({ color: COLORS.silver, roughness: 0.25, metalness: 0.9 });
    case "pcb":
      return new THREE.MeshStandardMaterial({ color: COLORS.pcb, roughness: 0.7, metalness: 0.1 });
    case "component":
      return new THREE.MeshStandardMaterial({ color: COLORS.component, roughness: 0.5, metalness: 0.3 });
    case "plastic":
      return new THREE.MeshStandardMaterial({ color: COLORS.plastic, roughness: 0.55, metalness: 0.05 });
    case "prop":
      return new THREE.MeshStandardMaterial({ color: COLORS.prop, roughness: 0.35, metalness: 0, transparent: true, opacity: 0.85, side: THREE.DoubleSide });
    case "battery":
      return new THREE.MeshStandardMaterial({ color: COLORS.battery, roughness: 0.3, metalness: 0.2 });
    case "strap":
      return new THREE.MeshStandardMaterial({ color: COLORS.strap, roughness: 0.8, metalness: 0 });
    case "lens":
      return new THREE.MeshStandardMaterial({ color: COLORS.lens, roughness: 0.1, metalness: 0.5 });
  }
}

/** Highlighted variant: tinted toward layout blue, like a selected body in CAD. */
function highlight(m: THREE.MeshStandardMaterial): THREE.MeshStandardMaterial {
  const h = m.clone();
  h.color = new THREE.Color(m.color).lerp(new THREE.Color(COLORS.blue), 0.7);
  h.emissive = new THREE.Color(COLORS.blue);
  h.emissiveIntensity = 0.35;
  h.metalness = Math.min(m.metalness, 0.3);
  h.roughness = Math.max(m.roughness, 0.45);
  return h;
}

let cache: { base: MatSet; hi: MatSet; edge: THREE.LineBasicMaterial; edgeHi: THREE.LineBasicMaterial } | null = null;

/** One shared set of materials for every viewer on the site. */
export function getMaterials() {
  if (cache) return cache;
  const keys: MatKey[] = ["carbon", "steel", "aluminum", "anodized", "silver", "pcb", "component", "plastic", "prop", "battery", "strap", "lens"];
  const base = {} as MatSet;
  const hi = {} as MatSet;
  for (const k of keys) {
    base[k] = make(k);
    hi[k] = highlight(base[k]);
  }
  hi.prop.opacity = 0.9;
  cache = {
    base,
    hi,
    edge: new THREE.LineBasicMaterial({ color: COLORS.ink, transparent: true, opacity: 0.85 }),
    edgeHi: new THREE.LineBasicMaterial({ color: COLORS.blue }),
  };
  return cache;
}

/** Map a CAD (MTL) material name to a site material. */
export function matKeyForCadMaterial(name: string | undefined): MatKey {
  if (name && /carbon/i.test(name)) return "carbon";
  if (name && /alum/i.test(name)) return "aluminum";
  return "steel";
}

/** Night mode: light edge lines and a brighter selection blue so the model reads on a dark grid. */
export function setMaterialTheme(dark: boolean) {
  const m = getMaterials();
  m.edge.color.set(dark ? "#C9CCD0" : COLORS.ink);
  m.edge.opacity = dark ? 0.5 : 0.85;
  m.edgeHi.color.set(dark ? "#7088FF" : COLORS.blue);
}
