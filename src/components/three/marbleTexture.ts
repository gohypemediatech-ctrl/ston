import * as THREE from "three";

/**
 * Procedural marble — rendered once on the GPU into a render target and then
 * used as a regular `map` on a physical (clear-coated) material.
 * Domain-warped fBm gives the cloudy ground; warped sine ridges give veins.
 */

export interface MarbleRecipe {
  name: string;
  origin: string;
  base: string;
  base2: string;
  vein: string;
  vein2: string;
  /** Higher = thinner, crisper veins. */
  sharp: number;
  /** 0–1 vein strength. */
  amount: number;
  /** Overall pattern scale. */
  scale: number;
  seed: number;
  /** Travertine-style horizontal banding + pores. */
  travertine?: boolean;
}

export const MARBLES: MarbleRecipe[] = [
  {
    name: "Bianco Carrara",
    origin: "Tuscany, Italy",
    base: "#f5f2ed",
    base2: "#e4ded5",
    vein: "#7d7873",
    vein2: "#b4aea6",
    sharp: 28,
    amount: 0.85,
    scale: 2.0,
    seed: 3.1,
  },
  {
    name: "Nero Marquina",
    origin: "Markina, Spain",
    base: "#0f0f0f",
    base2: "#1f1d1b",
    vein: "#ece6dc",
    vein2: "#a59d92",
    sharp: 36,
    amount: 0.95,
    scale: 1.9,
    seed: 11.7,
  },
  {
    name: "Statuario Venato",
    origin: "Carrara, Italy",
    base: "#f8f4ed",
    base2: "#ebe2d2",
    vein: "#a8834c",
    vein2: "#6c665f",
    sharp: 13,
    amount: 0.9,
    scale: 1.5,
    seed: 27.4,
  },
  {
    name: "Emerald Onyx",
    origin: "Exotic slab",
    base: "#173328",
    base2: "#2c5644",
    vein: "#d4e6d6",
    vein2: "#0b1a13",
    sharp: 18,
    amount: 0.75,
    scale: 2.4,
    seed: 41.2,
  },
  {
    name: "Roman Travertine",
    origin: "Tivoli quarry",
    base: "#e3d1b2",
    base2: "#d2b994",
    vein: "#b49770",
    vein2: "#f0e2c6",
    sharp: 7,
    amount: 0.45,
    scale: 1.6,
    seed: 5.9,
    travertine: true,
  },
  {
    name: "Botticino Classico",
    origin: "Brescia, Italy",
    base: "#ede0c9",
    base2: "#dccaa9",
    vein: "#b0925f",
    vein2: "#f7f0e3",
    sharp: 22,
    amount: 0.7,
    scale: 2.0,
    seed: 63.3,
  },
];

const vertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

const fragment = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  uniform vec3 uBase;
  uniform vec3 uBase2;
  uniform vec3 uVein;
  uniform vec3 uVein2;
  uniform float uSharp;
  uniform float uAmount;
  uniform float uScale;
  uniform float uSeed;
  uniform float uTravertine;
  uniform vec2 uAspect;

  float hash(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    mat2 m = mat2(1.6, 1.2, -1.2, 1.6);
    for (int i = 0; i < 6; i++) {
      v += a * noise(p);
      p = m * p;
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec2 p = vUv * uAspect * uScale + uSeed;

    // Domain warping for natural, flowing structure.
    // Gentle domain warping — long, flowing structure rather than swirls.
    vec2 q = vec2(fbm(p), fbm(p + vec2(5.2, 1.3)));
    vec2 r = vec2(
      fbm(p + 1.9 * q + vec2(1.7, 9.2)),
      fbm(p + 1.9 * q + vec2(8.3, 2.8))
    );
    float f = fbm(p + 1.6 * r);

    vec3 col = mix(uBase, uBase2, smoothstep(0.3, 0.8, f));

    if (uTravertine > 0.5) {
      // Horizontal sedimentary banding.
      float band = sin(p.y * 7.0 + f * 4.0 + r.x * 1.5) * 0.5 + 0.5;
      col = mix(col, uVein, smoothstep(0.6, 1.0, band) * uAmount);
      col = mix(col, uVein2, smoothstep(0.7, 1.0, 1.0 - band) * 0.4);
      // Fine, elongated pores.
      vec2 pp = vec2(p.x * 5.0, p.y * 30.0) + r * 3.0;
      float pore = smoothstep(0.8, 0.88, noise(pp)) * smoothstep(0.4, 0.7, noise(pp * 0.3 + 3.0));
      col = mix(col, uVein * 0.62, pore * 0.75);
    } else {
      // Primary veins: ridged iso-lines of a warped fBm (natural branching).
      float n1 = fbm(vec2(p.x * 0.55, p.y * 0.9) + 1.4 * r);
      float vein1 = pow(1.0 - abs(2.0 * n1 - 1.0), uSharp);
      // Secondary hair-line veins.
      float n2 = fbm(p * 1.7 + 2.2 * q + 7.0);
      float vein2 = pow(1.0 - abs(2.0 * n2 - 1.0), uSharp * 2.2);
      // Soft halo around primary veins (stone "bleed").
      float halo = pow(1.0 - abs(2.0 * n1 - 1.0), uSharp * 0.18);

      col = mix(col, mix(col, uVein, 0.35), halo * uAmount * 0.6);
      col = mix(col, uVein, clamp(vein1 * uAmount * 1.25, 0.0, 1.0));
      col = mix(col, uVein2, clamp(vein2 * uAmount * 0.75, 0.0, 1.0));
    }

    // Subtle crystalline sparkle.
    float grain = hash(vUv * 1024.0 + uSeed) * 0.035 - 0.0175;
    col += grain;

    gl_FragColor = vec4(col, 1.0);
  }
`;

/** Renders a marble recipe into a texture (once). Caller owns disposal. */
export function createMarbleTexture(
  gl: THREE.WebGLRenderer,
  recipe: MarbleRecipe,
  size = 1024,
  aspect: [number, number] = [1, 1.5]
): THREE.Texture {
  const target = new THREE.WebGLRenderTarget(size, Math.round(size * (aspect[1] / aspect[0])), {
    colorSpace: THREE.SRGBColorSpace,
    generateMipmaps: true,
    minFilter: THREE.LinearMipmapLinearFilter,
    magFilter: THREE.LinearFilter,
    depthBuffer: false,
  });

  const material = new THREE.ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: fragment,
    uniforms: {
      uBase: { value: new THREE.Color(recipe.base) },
      uBase2: { value: new THREE.Color(recipe.base2) },
      uVein: { value: new THREE.Color(recipe.vein) },
      uVein2: { value: new THREE.Color(recipe.vein2) },
      uSharp: { value: recipe.sharp },
      uAmount: { value: recipe.amount },
      uScale: { value: recipe.scale },
      uSeed: { value: recipe.seed },
      uTravertine: { value: recipe.travertine ? 1 : 0 },
      uAspect: { value: new THREE.Vector2(aspect[0], aspect[1]) },
    },
    depthTest: false,
    depthWrite: false,
  });

  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material);
  scene.add(quad);

  const prevTarget = gl.getRenderTarget();
  gl.setRenderTarget(target);
  gl.render(scene, camera);
  gl.setRenderTarget(prevTarget);

  quad.geometry.dispose();
  material.dispose();

  const texture = target.texture;
  texture.anisotropy = gl.capabilities.getMaxAnisotropy();
  // Keep the target alive with the texture; dispose both together.
  texture.userData.renderTarget = target;
  return texture;
}

export function disposeMarbleTexture(texture: THREE.Texture) {
  const target = texture.userData.renderTarget as THREE.WebGLRenderTarget | undefined;
  if (target) target.dispose();
  else texture.dispose();
}
