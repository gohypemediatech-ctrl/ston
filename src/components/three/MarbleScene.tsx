"use client";

import { useEffect, useMemo, useRef, useState, type RefObject } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Html, Lightformer, Sparkles } from "@react-three/drei";
import type { MotionValue } from "framer-motion";
import {
  MARBLES,
  createMarbleTexture,
  disposeMarbleTexture,
} from "./marbleTexture";

/* ─────────────────────────────────────────────────────────────
   Slab layout — positions are fractions of the visible frustum at the
   slab's depth (fx, fy ∈ −1…1), so slabs frame the headline in the
   margins at any aspect ratio. Separate layouts for landscape / portrait.
   ───────────────────────────────────────────────────────────── */
interface Placement {
  fx: number;
  fy: number;
  z: number;
}

interface SlabConfig {
  recipe: number;
  landscape: Placement;
  portrait: Placement;
  rotation: [number, number, number];
  size: [number, number];
  float: number;
  /** Slot (0 = left … 5 = right) in the swatch fan the slabs gather into on scroll. */
  fan: number;
}

const SLABS: SlabConfig[] = [
  // Bianco Carrara — bottom-left, nearest
  { recipe: 0, landscape: { fx: -0.84, fy: -0.5, z: 0.4 }, portrait: { fx: -0.66, fy: -0.86, z: 0 }, rotation: [0.1, 0.62, 0.08], size: [1.25, 1.85], float: 1, fan: 2 },
  // Statuario Venato — right, upper-middle
  { recipe: 2, landscape: { fx: 0.86, fy: 0.3, z: -0.3 }, portrait: { fx: 0.7, fy: 0.84, z: -0.4 }, rotation: [-0.06, -0.66, -0.07], size: [1.25, 1.85], float: 0.9, fan: 3 },
  // Nero Marquina — top-left, mid depth
  { recipe: 1, landscape: { fx: -0.66, fy: 0.62, z: -2.6 }, portrait: { fx: -0.62, fy: 0.9, z: -2.8 }, rotation: [-0.22, 0.42, -0.16], size: [1.15, 1.7], float: 1.2, fan: 1 },
  // Emerald Onyx — bottom-right, mid depth
  { recipe: 3, landscape: { fx: 0.66, fy: -0.66, z: -2.2 }, portrait: { fx: 0.64, fy: -0.9, z: -2.4 }, rotation: [0.26, -0.46, 0.2], size: [1.15, 1.7], float: 1.1, fan: 4 },
  // Roman Travertine — top-centre, far
  { recipe: 4, landscape: { fx: 0.2, fy: 0.84, z: -5 }, portrait: { fx: 0.08, fy: 1.04, z: -5 }, rotation: [0.62, -0.24, 0.36], size: [1.2, 1.8], float: 0.8, fan: 0 },
  // Botticino Classico — bottom-centre, far
  { recipe: 5, landscape: { fx: -0.22, fy: -0.9, z: -4.4 }, portrait: { fx: -0.08, fy: -1.06, z: -4.4 }, rotation: [-0.66, 0.28, -0.32], size: [1.15, 1.7], float: 0.8, fan: 5 },
];

const CAMERA_Z = 8;
const FOV = 35;
const TAN_HALF_FOV = Math.tan(THREE.MathUtils.degToRad(FOV / 2));

const DEPTH = 0.085;

function easeOutExpo(t: number) {
  return t >= 1 ? 1 : 1 - Math.pow(2, -10 * t);
}

/** Rounded slab with a soft bevel and planar UVs (texture maps 0–1 on faces). */
function createSlabGeometry(w: number, h: number, depth: number) {
  const r = Math.min(w, h) * 0.035;
  const x = -w / 2;
  const y = -h / 2;
  const shape = new THREE.Shape();
  shape.moveTo(x + r, y);
  shape.lineTo(x + w - r, y);
  shape.quadraticCurveTo(x + w, y, x + w, y + r);
  shape.lineTo(x + w, y + h - r);
  shape.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  shape.lineTo(x + r, y + h);
  shape.quadraticCurveTo(x, y + h, x, y + h - r);
  shape.lineTo(x, y + r);
  shape.quadraticCurveTo(x, y, x + r, y);

  const bevel = Math.min(depth * 0.3, 0.022);
  const core = depth - bevel * 2;
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: core,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 4,
    curveSegments: 8,
  });
  geo.translate(0, 0, -core / 2);

  const pos = geo.attributes.position;
  const uv = geo.attributes.uv;
  for (let i = 0; i < pos.count; i++) {
    uv.setXY(i, (pos.getX(i) + w / 2) / w, (pos.getY(i) + h / 2) / h);
  }
  uv.needsUpdate = true;
  return geo;
}

interface SlabProps {
  config: SlabConfig;
  index: number;
  progress: MotionValue<number>;
  hovered: number | null;
  onHover: (index: number | null) => void;
  reduced: boolean;
}

function Slab({ config, index, progress, hovered, onHover, reduced }: SlabProps) {
  const gl = useThree((s) => s.gl);
  const group = useRef<THREE.Group>(null);
  const recipe = MARBLES[config.recipe];
  const [w, h] = config.size;

  const geometry = useMemo(() => createSlabGeometry(w, h, DEPTH), [w, h]);
  const texture = useMemo(
    () => createMarbleTexture(gl, recipe, 768, [w, h]),
    [gl, recipe, w, h]
  );

  useEffect(
    () => () => {
      geometry.dispose();
      disposeMarbleTexture(texture);
    },
    [geometry, texture]
  );

  const isHover = hovered === index;

  useFrame((state, delta) => {
    const g = group.current;
    if (!g) return;
    const t = state.clock.elapsedTime;
    const p = reduced ? 0 : progress.get();
    const aspect = state.viewport.aspect;

    // Resolve the frustum-fraction placement for the current aspect ratio.
    const portrait = aspect < 1;
    const place = portrait ? config.portrait : config.landscape;
    const halfH = (CAMERA_Z - place.z) * TAN_HALF_FOV;
    const halfW = halfH * aspect;

    // Intro: slabs fly in from deep space after the loader lifts.
    const intro = reduced
      ? 1
      : easeOutExpo(THREE.MathUtils.clamp((t - 0.9 - index * 0.11) / 1.9, 0, 1));

    const bx = place.fx * halfW;
    const by = place.fy * halfH;
    const bz = place.z;
    const bob = reduced ? 0 : Math.sin(t * 0.55 + index * 1.7) * 0.09 * config.float;

    // Scroll choreography: scattered → gathered into a swatch fan.
    const m = reduced ? 0 : THREE.MathUtils.smoothstep(p, 0.1, 0.7);
    // Normalise slab sizes so the fan reads as one even set of swatches,
    // laid on a wide arc around a pivot below the frame centre.
    const G = portrait ? 0.58 : 1;
    const fanScale = 0.82 * G * (1.85 / h);
    const theta = (2.5 - config.fan) * 0.2;
    const lift = isHover && m > 0.5 ? 0.3 * G : 0;
    const radius = G * (1.25 + 0.76) + lift;
    const pivotY = G * -1.985;
    const fx = -Math.sin(theta) * radius;
    const fy = pivotY + Math.cos(theta) * radius;
    const fz = -0.8 + config.fan * 0.02;

    const tx = THREE.MathUtils.lerp(bx, fx, m);
    const ty = THREE.MathUtils.lerp(by + bob, fy, m);
    const tz = THREE.MathUtils.lerp(bz, fz, m) - (1 - intro) * 14;

    g.position.x = THREE.MathUtils.damp(g.position.x, tx, 5, delta);
    g.position.y = THREE.MathUtils.damp(g.position.y, ty, 5, delta);
    g.position.z = THREE.MathUtils.damp(g.position.z, tz, 5, delta);

    const [rx, ry, rz] = config.rotation;
    const idle = reduced ? 0 : Math.sin(t * 0.22 + index) * 0.1;
    const face = isHover ? 0.35 : 1;
    const twist = (1 - intro) * 1.6;
    const sx = rx * face + idle * 0.5;
    const sy = ry * face + idle + twist;
    const sz = rz * face + idle * 0.3;
    const fanTilt = Math.sin(t * 0.4 + config.fan) * 0.04;
    g.rotation.x = THREE.MathUtils.damp(g.rotation.x, THREE.MathUtils.lerp(sx, -0.06 + fanTilt, m), 4, delta);
    g.rotation.y = THREE.MathUtils.damp(g.rotation.y, THREE.MathUtils.lerp(sy, fanTilt, m), 4, delta);
    g.rotation.z = THREE.MathUtils.damp(g.rotation.z, THREE.MathUtils.lerp(sz, theta, m), 4, delta);

    const scatterScale = portrait ? 0.6 : 1;
    const s = THREE.MathUtils.lerp(scatterScale, fanScale, m) * (isHover ? 1.06 : 1);
    g.scale.setScalar(THREE.MathUtils.damp(g.scale.x, s, 6, delta));
  });

  return (
    <group ref={group} position={[0, 0, -20]}>
      <mesh
        geometry={geometry}
        onPointerOver={(e) => {
          e.stopPropagation();
          onHover(index);
        }}
        onPointerOut={() => onHover(null)}
      >
        <meshPhysicalMaterial
          map={texture}
          roughness={0.17}
          metalness={0}
          clearcoat={1}
          clearcoatRoughness={0.05}
          envMapIntensity={0.95}
          specularIntensity={0.6}
        />
      </mesh>
      {isHover && (
        <Html
          position={[0, h / 2 + 0.28, 0]}
          center
          zIndexRange={[20, 0]}
          style={{ pointerEvents: "none" }}
        >
          <div className="whitespace-nowrap rounded-full border border-cream/15 bg-ink/70 px-4 py-2 text-center backdrop-blur-md">
            <p className="font-display text-lg leading-none text-cream">
              {recipe.name}
            </p>
            <p className="mt-1 text-[9px] font-medium uppercase tracking-[0.3em] text-gold">
              {recipe.origin}
            </p>
          </div>
        </Html>
      )}
    </group>
  );
}

function CameraRig({
  progress,
  reduced,
}: {
  progress: MotionValue<number>;
  reduced: boolean;
}) {
  useFrame((state, delta) => {
    const p = reduced ? 0 : progress.get();
    const cam = state.camera;
    const px = reduced ? 0 : state.pointer.x;
    const py = reduced ? 0 : state.pointer.y;
    cam.position.x = THREE.MathUtils.damp(cam.position.x, px * 0.6, 2.5, delta);
    cam.position.y = THREE.MathUtils.damp(cam.position.y, py * 0.38, 2.5, delta);
    cam.position.z = THREE.MathUtils.damp(cam.position.z, CAMERA_Z - p * 1.4, 3, delta);
    cam.lookAt(0, 0, -2);
  });
  return null;
}

function Studio() {
  return (
    <Environment resolution={256} frames={1}>
      {/* Warm overhead softbox */}
      <Lightformer
        form="rect"
        intensity={3.2}
        color="#fff1dc"
        position={[0, 6, -1]}
        rotation-x={Math.PI / 2}
        scale={[12, 3, 1]}
      />
      {/* Rose rim (brand) */}
      <Lightformer
        form="rect"
        intensity={2.2}
        color="#d79cb1"
        position={[-7, 0.5, 1]}
        rotation-y={Math.PI / 2}
        scale={[4, 9, 1]}
      />
      {/* Gold rim */}
      <Lightformer
        form="rect"
        intensity={2.6}
        color="#e3cfa9"
        position={[7, -0.5, 2]}
        rotation-y={-Math.PI / 2}
        scale={[4, 9, 1]}
      />
      {/* Ring catch-light, reads as a polished reflection */}
      <Lightformer
        form="ring"
        intensity={0.9}
        color="#fff6ea"
        position={[2, 3, 9]}
        scale={2.2}
      />
      {/* Low cool fill */}
      <Lightformer
        form="rect"
        intensity={0.6}
        color="#cfd6e6"
        position={[0, -6, 2]}
        rotation-x={-Math.PI / 2}
        scale={[12, 3, 1]}
      />
    </Environment>
  );
}

function Scene({
  progress,
  reduced,
}: {
  progress: MotionValue<number>;
  reduced: boolean;
}) {
  const [hovered, setHovered] = useState<number | null>(null);

  useEffect(() => {
    document.documentElement.style.cursor = hovered !== null ? "grab" : "";
    return () => {
      document.documentElement.style.cursor = "";
    };
  }, [hovered]);

  return (
    <>
      <fog attach="fog" args={["#0e0d0c", 9, 22]} />
      <ambientLight intensity={0.22} />
      <directionalLight position={[3, 5, 6]} intensity={1.4} color="#fff1dc" />
      <pointLight position={[-4, -2, 4]} intensity={14} distance={14} color="#d79cb1" />
      <pointLight position={[4, 3, 3]} intensity={10} distance={14} color="#e3cfa9" />
      <Studio />
      {SLABS.map((config, i) => (
        <Slab
          key={i}
          config={config}
          index={i}
          progress={progress}
          hovered={hovered}
          onHover={setHovered}
          reduced={reduced}
        />
      ))}
      {!reduced && (
        <Sparkles
          count={80}
          scale={[14, 8, 10]}
          position={[0, 0, -2]}
          size={2.4}
          speed={0.22}
          opacity={0.55}
          color="#e3cfa9"
        />
      )}
      <CameraRig progress={progress} reduced={reduced} />
    </>
  );
}

export interface MarbleSceneProps {
  progress: MotionValue<number>;
  /** Pause rendering when the hero is off-screen. */
  active: boolean;
  /** Element that receives pointer events (so the overlay doesn't block parallax). */
  eventSource: RefObject<HTMLElement | null>;
  reduced: boolean;
  onReady?: () => void;
}

export default function MarbleScene({
  progress,
  active,
  eventSource,
  reduced,
  onReady,
}: MarbleSceneProps) {
  return (
    <Canvas
      eventSource={eventSource as RefObject<HTMLElement>}
      eventPrefix="client"
      frameloop={active ? "always" : "never"}
      dpr={[1, 1.75]}
      camera={{ position: [0, 0, CAMERA_Z], fov: FOV, near: 0.1, far: 60 }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.AgXToneMapping;
        gl.toneMappingExposure = 1.05;
        gl.setClearColor(0x000000, 0);
        onReady?.();
      }}
    >
      <Scene progress={progress} reduced={reduced} />
    </Canvas>
  );
}
