"use client";

import * as THREE from "three";
import { Environment, Lightformer } from "@react-three/drei";

/* Shared by the hero scene and the product-page slab viewer. */

/** Rounded slab with a soft bevel and planar UVs (texture maps 0–1 on faces). */
export function createSlabGeometry(w: number, h: number, depth: number) {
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

/** Warm gallery studio: softboxes and brand-coloured rims as an environment map. */
export function Studio({ neutral = false }: { neutral?: boolean } = {}) {
  // Neutral: near-white rims, for showing a lot's true colour (product page).
  const rose = neutral ? "#f4eef0" : "#d79cb1";
  const gold = neutral ? "#f5efe4" : "#e3cfa9";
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
        intensity={neutral ? 1.4 : 2.2}
        color={rose}
        position={[-7, 0.5, 1]}
        rotation-y={Math.PI / 2}
        scale={[4, 9, 1]}
      />
      {/* Gold rim */}
      <Lightformer
        form="rect"
        intensity={neutral ? 1.8 : 2.6}
        color={gold}
        position={[7, -0.5, 2]}
        rotation-y={-Math.PI / 2}
        scale={[4, 9, 1]}
      />
      {/* Ring catch-light, reads as a polished reflection (kept soft on the
          product page, where a hot spot would hide the stone's veining) */}
      <Lightformer
        form="ring"
        intensity={neutral ? 0.4 : 0.9}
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
