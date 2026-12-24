"use client";

import {
  Suspense,
  useEffect,
  useMemo,
  useRef,
  type MutableRefObject,
  type PointerEvent as ReactPointerEvent,
} from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, useTexture } from "@react-three/drei";
import { Studio, createSlabGeometry } from "./studio";
import type { MarbleListing } from "@/data/marbles";

/* ─────────────────────────────────────────────────────────────
   Product-page slab viewer — the lot's own face on a bevelled slab,
   lit in the gallery studio. The material follows the lot's finish so
   polished stone reads glossy and honed / leather / brushed read matte.
   ───────────────────────────────────────────────────────────── */

const FINISH: Record<
  MarbleListing["finish"],
  { roughness: number; clearcoat: number; clearcoatRoughness: number; env: number; bump: number }
> = {
  Polished: { roughness: 0.14, clearcoat: 1, clearcoatRoughness: 0.04, env: 1, bump: 0 },
  Honed: { roughness: 0.6, clearcoat: 0, clearcoatRoughness: 0.5, env: 0.6, bump: 0 },
  Leather: { roughness: 0.5, clearcoat: 0.2, clearcoatRoughness: 0.45, env: 0.7, bump: 0.35 },
  Brushed: { roughness: 0.66, clearcoat: 0, clearcoatRoughness: 0.6, env: 0.55, bump: 0.25 },
};

const W = 1.6;
const H = 2.0;

/** Drag state shared between DOM pointer handlers and the render loop. */
export interface SlabControl {
  yaw: number;
  pitch: number;
  velocity: number;
  dragging: boolean;
  lastInput: number;
  /** When the pointer last moved during a drag (ms). */
  lastMove: number;
}

function Slab({
  listing,
  controlRef,
  reduced,
  onReady,
}: {
  listing: MarbleListing;
  controlRef: MutableRefObject<SlabControl>;
  reduced: boolean;
  onReady?: () => void;
}) {
  const gl = useThree((s) => s.gl);
  const group = useRef<THREE.Group>(null);
  // Own clock: r3f resets its clock whenever the frameloop is toggled
  // (tab hidden / stage off-screen), which would replay the entrance.
  const clockRef = useRef(0);
  const texture = useTexture(listing.swatch, (tex) => {
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = Math.min(8, gl.capabilities.getMaxAnisotropy());
  });
  const finish = FINISH[listing.finish];
  const mm = Number.parseFloat(listing.thickness) || 18;
  const depth = THREE.MathUtils.clamp(mm * 0.0046, 0.07, 0.13);

  const geometry = useMemo(() => createSlabGeometry(W, H, depth), [depth]);

  useEffect(() => () => geometry.dispose(), [geometry]);

  useEffect(() => {
    onReady?.();
  }, [onReady]);

  useFrame((state, delta) => {
    const g = group.current;
    if (!g) return;
    const c = controlRef.current;
    const dt = Math.min(delta, 0.1);
    clockRef.current += dt;
    const t = clockRef.current;

    if (!c.dragging) {
      // Inertia, frame-rate independent.
      c.yaw += c.velocity * dt * 60;
      c.velocity *= Math.pow(0.9, dt * 60);
    }

    // Gentle sway once the visitor has let go for a moment.
    const idleFor = performance.now() - c.lastInput;
    const swayAmt = reduced ? 0 : THREE.MathUtils.smoothstep(idleFor, 1800, 4200);
    const sway = Math.sin(t * 0.42) * 0.42 * swayAmt;
    const bob = reduced ? 0 : Math.sin(t * 0.8) * 0.035;

    // Entrance: rises in from below with a turn.
    const intro = reduced ? 1 : 1 - Math.pow(1 - THREE.MathUtils.clamp(t / 1.6, 0, 1), 3);

    g.rotation.y = THREE.MathUtils.damp(g.rotation.y, c.yaw + sway + (1 - intro) * 1.2, 6, delta);
    g.rotation.x = THREE.MathUtils.damp(g.rotation.x, c.pitch, 6, delta);
    g.position.y = THREE.MathUtils.damp(g.position.y, bob - (1 - intro) * 0.9, 5, delta);

    // Camera drifts with the pointer for depth.
    const cam = state.camera;
    const px = reduced ? 0 : state.pointer.x;
    const py = reduced ? 0 : state.pointer.y;
    cam.position.x = THREE.MathUtils.damp(cam.position.x, px * 0.35, 2.5, delta);
    cam.position.y = THREE.MathUtils.damp(cam.position.y, 0.15 + py * 0.22, 2.5, delta);
    cam.lookAt(0, 0, 0);
  });

  return (
    <group ref={group} position={[0, -0.9, 0]}>
      <mesh geometry={geometry} castShadow>
        <meshPhysicalMaterial
          map={texture}
          bumpMap={finish.bump ? texture : null}
          bumpScale={finish.bump}
          roughness={finish.roughness}
          metalness={0}
          clearcoat={finish.clearcoat}
          clearcoatRoughness={finish.clearcoatRoughness}
          envMapIntensity={finish.env}
          specularIntensity={0.6}
        />
      </mesh>
    </group>
  );
}

export interface StoneViewerProps {
  listing: MarbleListing;
  /** Render only while visible (tab shown and on screen). */
  active: boolean;
  reduced: boolean;
  onReady?: () => void;
}

export default function StoneViewer({ listing, active, reduced, onReady }: StoneViewerProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const control = useRef<SlabControl>({
    yaw: -0.62,
    pitch: 0.1,
    velocity: 0,
    dragging: false,
    lastInput: 0,
    lastMove: 0,
  });
  const last = useRef({ x: 0, y: 0 });

  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const c = control.current;
    c.dragging = true;
    c.velocity = 0;
    c.lastInput = performance.now();
    last.current = { x: e.clientX, y: e.clientY };
  };
  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const c = control.current;
    if (!c.dragging) return;
    const dx = e.clientX - last.current.x;
    const dy = e.clientY - last.current.y;
    last.current = { x: e.clientX, y: e.clientY };
    c.yaw += dx * 0.009;
    c.velocity = dx * 0.009;
    c.pitch = THREE.MathUtils.clamp(c.pitch + dy * 0.005, -0.45, 0.45);
    c.lastInput = c.lastMove = performance.now();
  };
  const endDrag = () => {
    const c = control.current;
    c.dragging = false;
    const now = performance.now();
    // Held still before letting go → no fling.
    if (now - c.lastMove > 60) c.velocity = 0;
    c.lastInput = now;
  };

  return (
    <div
      ref={wrapRef}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      className="absolute inset-0 cursor-grab touch-pan-y active:cursor-grabbing"
    >
      <Canvas
        eventSource={wrapRef as MutableRefObject<HTMLElement>}
        frameloop={active ? "always" : "never"}
        dpr={[1, 1.75]}
        shadows
        camera={{ position: [0, 0.15, 5.6], fov: 30, near: 0.1, far: 40 }}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
        onCreated={({ gl }) => {
          // Khronos PBR Neutral keeps the stone's true colour (made for product shots).
          gl.toneMapping = THREE.NeutralToneMapping;
          gl.toneMappingExposure = 0.92;
          gl.setClearColor(0x000000, 0);
        }}
      >
        {/* Mostly neutral light so the stone keeps its true colour; faint brand rims. */}
        <ambientLight intensity={0.35} />
        <directionalLight position={[2.5, 4, 5]} intensity={1.7} color="#fff6ec" castShadow />
        <pointLight position={[-3.5, -1, 3]} intensity={3} distance={12} color="#e9d6de" />
        <pointLight position={[3.5, 2.5, 2.5]} intensity={4} distance={12} color="#efe3cc" />
        <Studio neutral />
        <Suspense fallback={null}>
          <Slab listing={listing} controlRef={control} reduced={reduced} onReady={onReady} />
        </Suspense>
        <ContactShadows
          position={[0, -1.32, 0]}
          opacity={0.55}
          scale={6}
          blur={2.6}
          far={2.2}
          color="#000000"
        />
      </Canvas>
    </div>
  );
}
