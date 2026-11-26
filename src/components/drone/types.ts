import type * as THREE from "three";
import type { MatKey } from "./materials";

/** Shared, mutable animation state (written every frame, never triggers React renders). */
export type AnimState = {
  t: number; // seconds since the model appeared
  explode: number; // 0..1 effective explode amount this frame
  propSpeed: number; // rad/s
  assembled: boolean;
};

/** Build order for the assemble-on-load animation. */
export const STAGES = ["bottom", "standoff", "fc", "top", "screw", "motor", "camera", "battery", "prop"] as const;
export type Stage = (typeof STAGES)[number];

export type AddedKind = "motor" | "prop" | "fc" | "camera" | "antenna" | "battery";

/** One animated piece of the assembly. Positions in millimetres, model space (Y up, centred). */
export type PartDef = {
  key: string;
  groupId: string; // feature tree id
  stage: Stage;
  center: THREE.Vector3; // assembled position
  dir: THREE.Vector3; // displacement at full explode (mm)
  rotation?: THREE.Euler; // fixed orientation (added parts)
  twistAxis?: THREE.Vector3; // spins about this axis while assembling
  twistTurns?: number;
  label?: string; // feature tree label (for the callouts)
  content:
    | { type: "mesh"; geometry: THREE.BufferGeometry; edges: THREE.BufferGeometry | null; mat: MatKey }
    | { type: "added"; kind: AddedKind; cw?: boolean };
};
