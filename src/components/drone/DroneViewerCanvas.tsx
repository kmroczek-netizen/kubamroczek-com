"use client";

import { ContactShadows, Environment, GizmoHelper, GizmoViewcube, Lightformer, OrbitControls } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Component, Suspense, useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import * as THREE from "three";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import { droneModel } from "@/content/site";
import { useTheme } from "@/lib/useTheme";
import { CadDrone, ProceduralDrone, type ModelProps } from "./DroneModel";
import { setMaterialTheme } from "./materials";

export type ViewerProps = {
  mode: "hero" | "inspect";
  explode: RefObject<number>;
  reduced: boolean;
  onReady?: () => void;
  controlsRef?: RefObject<OrbitControlsImpl | null>;
  ariaLabel: string;
};

class ModelErrorBoundary extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

/** Camera start: 3/4 front view (front of the drone is +Z). */
const POLAR = THREE.MathUtils.degToRad(60);
const AZIMUTH = THREE.MathUtils.degToRad(38);
function startPosition(radius: number): [number, number, number] {
  return [radius * Math.sin(POLAR) * Math.sin(AZIMUTH), radius * Math.cos(POLAR) + 0.25, radius * Math.sin(POLAR) * Math.cos(AZIMUTH)];
}

/** Hero on wide screens: shift the render so the drone sits centre-right, clear of the headline. */
function HeroFraming({ enabled }: { enabled: boolean }) {
  const size = useThree((s) => s.size);
  const get = useThree((s) => s.get);
  useEffect(() => {
    const cam = get().camera as THREE.PerspectiveCamera;
    if (enabled && size.width >= 1024) {
      cam.zoom = 1;
      cam.setViewOffset(size.width, size.height, -size.width * 0.19, size.height * 0.2, size.width, size.height);
    } else if (enabled) {
      // tablet / phone: model sits under the headline, so fill the box
      cam.zoom = size.width < 500 ? 1.15 : 1.35;
      cam.setViewOffset(size.width, size.height, 0, size.height * 0.12, size.width, size.height);
    } else {
      cam.zoom = 1;
      cam.clearViewOffset();
    }
    cam.updateProjectionMatrix();
    return () => {
      cam.clearViewOffset();
      cam.updateProjectionMatrix();
    };
  }, [get, size.width, size.height, enabled]);
  return null;
}

/** Slow turntable that pauses while you drag and eases back after 3 s idle. */
function Turntable({ enabled, explode }: { enabled: boolean; explode: RefObject<number> }) {
  const controls = useThree((s) => s.controls) as OrbitControlsImpl | null;
  const interacting = useRef(false);
  const lastEnd = useRef(-10);
  const speed = useRef(0);
  useEffect(() => {
    if (!controls) return;
    const onStart = () => (interacting.current = true);
    const onEnd = () => {
      interacting.current = false;
      lastEnd.current = performance.now() / 1000;
    };
    controls.addEventListener("start", onStart);
    controls.addEventListener("end", onEnd);
    return () => {
      controls.removeEventListener("start", onStart);
      controls.removeEventListener("end", onEnd);
    };
  }, [controls]);
  useFrame((state, dt) => {
    const c = state.controls as OrbitControlsImpl | null;
    if (!c) return;
    const idle = !interacting.current && performance.now() / 1000 - lastEnd.current > 3;
    const target = enabled && idle ? 0.55 * (1 - Math.min(1, (explode.current ?? 0) * 1.5)) : 0;
    speed.current += (target - speed.current) * Math.min(1, dt * 1.5);
    c.autoRotate = Math.abs(speed.current) > 0.001;
    c.autoRotateSpeed = speed.current;
  });
  return null;
}

/** Keeps a handle to the controls for the "Reset view" button. */
function ControlsHandle({ targetRef }: { targetRef?: RefObject<OrbitControlsImpl | null> }) {
  const controls = useThree((s) => s.controls) as OrbitControlsImpl | null;
  useEffect(() => {
    if (targetRef) targetRef.current = controls;
  }, [controls, targetRef]);
  return null;
}

export default function DroneViewerCanvas({ mode, explode, reduced, onReady, controlsRef, ariaLabel }: ViewerProps) {
  const wrap = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);
  const hero = mode === "hero";
  const radius = hero ? 7.4 : 5.6;
  const dark = useTheme() === "dark";
  useEffect(() => setMaterialTheme(dark), [dark]);

  // pause rendering when off-screen
  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { rootMargin: "100px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const modelProps: ModelProps = { mode, explode, reduced, onReady };
  return (
    <div ref={wrap} className="drone-canvas absolute inset-0 cursor-crosshair" data-zoom={!hero} role="img" aria-label={ariaLabel}>
      <Canvas
        frameloop={visible ? "always" : "never"}
        dpr={[1, 1.75]}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
        camera={{ fov: 26, near: 0.1, far: 100, position: startPosition(radius) }}
        onCreated={({ gl }) => {
          gl.domElement.setAttribute("aria-label", ariaLabel);
          // Skip shader info-log checks in production: faster startup, and no
          // harmless driver compiler notes (e.g. D3D X4122) in the console.
          gl.debug.checkShaderErrors = process.env.NODE_ENV !== "production";
          gl.toneMapping = THREE.ACESFilmicToneMapping;
          gl.toneMappingExposure = 1.05;
        }}
      >
        <ambientLight intensity={dark ? 0.75 : 0.55} />
        <directionalLight position={[4, 7, 5]} intensity={1.7} />
        <directionalLight position={[-5, 3, -3]} intensity={0.55} />
        <Environment resolution={128} frames={1}>
          <Lightformer form="rect" intensity={2.2} position={[0, 6, 0]} rotation-x={Math.PI / 2} scale={[12, 12, 1]} />
          <Lightformer form="rect" intensity={1.4} position={[-6, 1.5, 0]} rotation-y={Math.PI / 2} scale={[12, 1.5, 1]} />
          <Lightformer form="rect" intensity={1.4} position={[6, 1.5, 0]} rotation-y={-Math.PI / 2} scale={[12, 1.5, 1]} />
          <Lightformer form="ring" intensity={0.8} position={[0, 2, 7]} scale={4} />
        </Environment>

        <ModelErrorBoundary fallback={<ProceduralDrone {...modelProps} />}>
          <Suspense fallback={null}>{droneModel.path ? <CadDrone {...modelProps} /> : <ProceduralDrone {...modelProps} />}</Suspense>
        </ModelErrorBoundary>

        <ContactShadows position={[0, 0, 0]} scale={4} blur={2.6} far={1.2} opacity={dark ? 0.6 : 0.42} resolution={512} color={dark ? "#000000" : "#121314"} frames={reduced ? 1 : Infinity} />

        <OrbitControls
          makeDefault
          target={[0, 0.25, 0]}
          enablePan={false}
          enableZoom={!hero}
          minDistance={2.6}
          maxDistance={10}
          enableDamping
          dampingFactor={0.08}
          rotateSpeed={0.6}
          minPolarAngle={0.15}
          maxPolarAngle={Math.PI / 2 - 0.06}
        />
        <Turntable enabled={hero && !reduced} explode={explode} />
        <ControlsHandle targetRef={controlsRef} />
        <HeroFraming enabled={hero} />

        <GizmoHelper alignment="top-right" margin={[60, 60]}>
          <GizmoViewcube
            key={dark ? "dark" : "light"}
            color={dark ? "#2D3035" : "#E2E2DC"}
            hoverColor={dark ? "#7088FF" : "#1D3BD1"}
            textColor={dark ? "#E9E9E4" : "#121314"}
            strokeColor={dark ? "#9CA1A7" : "#5C6064"} opacity={1} font="500 18px ui-monospace, monospace" />
        </GizmoHelper>
      </Canvas>
    </div>
  );
}
