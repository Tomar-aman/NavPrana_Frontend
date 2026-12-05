/**
 * Three.js scene for the "Option 2" ghee story: one NavPrana jar, lit by its
 * own photo texture, with a gold rim light, a halo ring and GPU-animated gold
 * motes. Everything scroll-driven goes through update(progress) — the caller
 * owns the render loop, so nothing runs while the section is off screen.
 *
 * The jar geometry and label texture come from the same assets and helpers
 * as the homepage scroll showcase (jar.glb + jar-photo.jpg + buildJarTexture),
 * so both options show the identical jar.
 */
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { buildJarTexture, NP_LID_Y, TAU, clamp, lerp } from "../scroll-showcase/engine";

const ASSET = "/navprana-showcase";
const FOV = 20;

/* One pose per story step. rotY only ever grows, so scrolling turns the jar
   continuously; step 5 lands on a whole number of turns = label to the front. */
const KEYS = [
  { rotY: 0, tilt: -0.07, scale: 0.92, swirl: 0.05, rise: 0.05, spread: 1.0, ring: 0.18, glow: 0.55 },
  { rotY: 0.95, tilt: 0.06, scale: 0.96, swirl: 0.1, rise: 0.04, spread: 0.85, ring: 0.28, glow: 0.62 },
  { rotY: TAU + 0.35, tilt: 0, scale: 1.0, swirl: 0.85, rise: 0.02, spread: 0.72, ring: 0.95, glow: 0.78 },
  { rotY: TAU + 1.1, tilt: -0.05, scale: 1.05, swirl: 0.14, rise: 0.32, spread: 0.92, ring: 0.32, glow: 1.0 },
  { rotY: 2 * TAU, tilt: 0, scale: 1.1, swirl: 0.06, rise: 0.08, spread: 1.12, ring: 0.55, glow: 0.88 },
];

const smooth = (t) => t * t * (3 - 2 * t);

function poseAt(stepF) {
  const i = Math.min(KEYS.length - 2, Math.max(0, Math.floor(stepF)));
  const t = smooth(clamp(stepF - i));
  const a = KEYS[i];
  const b = KEYS[i + 1];
  const out = {};
  for (const k of Object.keys(a)) out[k] = lerp(a[k], b[k], t);
  return out;
}

const loadImage = (src) =>
  new Promise((res, rej) => {
    const img = new Image();
    img.decoding = "async";
    img.onload = () => res(img);
    img.onerror = rej;
    img.src = src;
  });

// Yield to the browser before a heavy synchronous step (texture building).
const idle = () =>
  new Promise((r) =>
    "requestIdleCallback" in window
      ? window.requestIdleCallback(() => r(), { timeout: 600 })
      : setTimeout(r, 16),
  );

function radialTexture(stops) {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const g = c.getContext("2d");
  const grd = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  stops.forEach(([o, col]) => grd.addColorStop(o, col));
  g.fillStyle = grd;
  g.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/** Jar geometry from jar.glb: normalised to height 1, cylindrical UVs, split into body + lid. */
function jarGeometry(gltf) {
  gltf.scene.updateMatrixWorld(true);
  let src = null;
  gltf.scene.traverse((o) => {
    if (!src && o.isMesh) src = o;
  });
  if (!src) throw new Error("jar.glb has no mesh");
  const geo = src.geometry.clone();
  geo.applyMatrix4(src.matrixWorld);
  geo.computeBoundingBox();
  const bb = geo.boundingBox;
  const bh = bb.max.y - bb.min.y;
  const bw = bb.max.x - bb.min.x;
  geo.translate(-(bb.min.x + bb.max.x) / 2, -(bb.min.y + bb.max.y) / 2, -(bb.min.z + bb.max.z) / 2);
  geo.scale(1 / bh, 1 / bh, 1 / bh);
  const pos = geo.attributes.position;
  const uv = new Float32Array(pos.count * 2);
  for (let k = 0; k < pos.count; k++) {
    uv[k * 2] = 0.5 + Math.atan2(pos.getX(k), pos.getZ(k)) / TAU;
    uv[k * 2 + 1] = clamp(pos.getY(k) + 0.5, 0, 1);
  }
  geo.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  if (!geo.index) {
    const idx = new Uint32Array(pos.count);
    for (let k = 0; k < pos.count; k++) idx[k] = k;
    geo.setIndex(new THREE.BufferAttribute(idx, 1));
  }
  geo.computeVertexNormals();
  const index = geo.index;
  const body = [];
  const lid = [];
  for (let t = 0; t < index.count; t += 3) {
    const a = index.getX(t);
    const b = index.getX(t + 1);
    const c = index.getX(t + 2);
    const cy = (pos.getY(a) + pos.getY(b) + pos.getY(c)) / 3;
    (cy > NP_LID_Y ? lid : body).push(a, b, c);
  }
  const bodyGeo = geo.clone();
  bodyGeo.setIndex(body);
  const lidGeo = geo.clone();
  lidGeo.setIndex(lid);
  return { bodyGeo, lidGeo, full: geo, aspect: bw / bh };
}

const RIM_VERT = /* glsl */ `
  varying vec3 vN;
  varying vec3 vV;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vN = normalize(normalMatrix * normal);
    vV = normalize(-mv.xyz);
    gl_Position = projectionMatrix * mv;
  }`;
const RIM_FRAG = /* glsl */ `
  uniform vec3 uColor;
  uniform float uIntensity;
  varying vec3 vN;
  varying vec3 vV;
  void main() {
    float f = pow(1.0 - abs(dot(normalize(vN), normalize(vV))), 3.0);
    gl_FragColor = vec4(uColor * f * uIntensity, f * uIntensity);
  }`;

const MOTE_VERT = /* glsl */ `
  attribute vec4 aSeed;   // angle, radius, start height, speed
  attribute float aSize;
  uniform float uTime;
  uniform float uSwirl;
  uniform float uRise;
  uniform float uSpread;
  uniform float uPx;
  varying float vAlpha;
  void main() {
    float ang = aSeed.x + uTime * (0.06 + uSwirl * 1.6) * aSeed.w;
    float r = aSeed.y * uSpread;
    float y = mod(aSeed.z + uTime * (0.03 + uRise) * aSeed.w + 0.95, 1.9) - 0.95;
    vec3 p = vec3(cos(ang) * r, y, sin(ang) * r);
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = aSize * uPx * (4.5 / -mv.z);
    vAlpha = smoothstep(0.95, 0.45, abs(y)) * (0.35 + 0.65 * fract(aSeed.w * 7.31));
  }`;
const MOTE_FRAG = /* glsl */ `
  uniform vec3 uColor;
  uniform float uOpacity;
  varying float vAlpha;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float a = smoothstep(0.5, 0.0, d);
    gl_FragColor = vec4(uColor, a * a * vAlpha * uOpacity);
  }`;

export async function createGheeScene(canvas, { reduced = false, fontFamily = "Inter, system-ui, sans-serif" } = {}) {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    powerPreference: "high-performance",
  });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 50);
  camera.position.set(0, 0, 5);

  const world = new THREE.Group();
  scene.add(world);

  /* pedestal glow under the jar */
  const pool = new THREE.Mesh(
    new THREE.PlaneGeometry(1, 1),
    new THREE.MeshBasicMaterial({
      map: radialTexture([
        [0, "rgba(240,205,120,0.9)"],
        [0.35, "rgba(200,150,60,0.35)"],
        [1, "rgba(0,0,0,0)"],
      ]),
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      toneMapped: false,
    }),
  );
  pool.rotation.x = -Math.PI / 2;
  pool.position.y = -0.52;
  pool.scale.set(1.5, 0.75, 1);
  world.add(pool);

  /* halo ring around the jar */
  const ringMat = new THREE.MeshBasicMaterial({
    color: 0xe2c47a,
    transparent: true,
    opacity: 0.3,
    side: THREE.DoubleSide,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    toneMapped: false,
  });
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.6, 0.606, 160), ringMat);
  const ring2 = new THREE.Mesh(new THREE.RingGeometry(0.74, 0.743, 160), ringMat.clone());
  const rings = new THREE.Group();
  rings.add(ring, ring2);
  rings.rotation.x = -1.28;
  rings.position.y = -0.08;
  world.add(rings);

  /* gold motes, animated entirely on the GPU */
  const MOTES = reduced ? 90 : 280;
  const seeds = new Float32Array(MOTES * 4);
  const sizes = new Float32Array(MOTES);
  for (let i = 0; i < MOTES; i++) {
    seeds[i * 4] = Math.random() * TAU;
    seeds[i * 4 + 1] = 0.34 + Math.pow(Math.random(), 0.7) * 0.85;
    seeds[i * 4 + 2] = Math.random() * 1.9 - 0.95;
    seeds[i * 4 + 3] = 0.5 + Math.random();
    sizes[i] = 3 + Math.random() * 7;
  }
  const moteGeo = new THREE.BufferGeometry();
  moteGeo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(MOTES * 3), 3));
  moteGeo.setAttribute("aSeed", new THREE.BufferAttribute(seeds, 4));
  moteGeo.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));
  const moteMat = new THREE.ShaderMaterial({
    vertexShader: MOTE_VERT,
    fragmentShader: MOTE_FRAG,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uTime: { value: 0 },
      uSwirl: { value: 0.05 },
      uRise: { value: 0.05 },
      uSpread: { value: 1 },
      uPx: { value: 1 },
      uColor: { value: new THREE.Color(0xf0d28a) },
      uOpacity: { value: 1 },
    },
  });
  const motes = new THREE.Points(moteGeo, moteMat);
  motes.frustumCulled = false;
  world.add(motes);

  /* the jar */
  const jarRoot = new THREE.Group();
  const spin = new THREE.Group();
  jarRoot.add(spin);
  world.add(jarRoot);

  const [photo, gltf] = await Promise.all([
    loadImage(`${ASSET}/jar-photo.jpg`),
    new GLTFLoader().loadAsync(`${ASSET}/jar.glb`),
  ]);
  const { bodyGeo, lidGeo, full } = jarGeometry(gltf);

  const textures = {};
  const makeTexture = async (variant) => {
    if (textures[variant]) return textures[variant];
    await idle();
    const cv = buildJarTexture(photo, {
      buffalo: variant === "buffalo",
      oneLitre: false,
      fontFamily,
    });
    const tex = new THREE.CanvasTexture(cv);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    tex.wrapS = THREE.RepeatWrapping;
    textures[variant] = tex;
    return tex;
  };

  // Unlit: the studio lighting is already in the photo.
  const jarMat = new THREE.MeshBasicMaterial({ map: await makeTexture("cow"), toneMapped: false });
  const body = new THREE.Mesh(bodyGeo, jarMat);
  const lid = new THREE.Mesh(lidGeo, jarMat);
  spin.add(body, lid);

  // gold rim light: a slightly larger additive fresnel shell
  const rim = new THREE.Mesh(
    full,
    new THREE.ShaderMaterial({
      vertexShader: RIM_VERT,
      fragmentShader: RIM_FRAG,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uColor: { value: new THREE.Color(0xf3c96a) },
        uIntensity: { value: 0.9 },
      },
    }),
  );
  rim.scale.setScalar(1.012);
  spin.add(rim);

  let fill = 0.66;
  let variant = "cow";
  let swapAnim = null; // { t0, from } — extra turn while the label changes
  let lastSwap = 0;

  const resize = (w, h, dpr) => {
    renderer.setPixelRatio(dpr);
    renderer.setSize(w, h, false);
    camera.aspect = w / Math.max(h, 1);
    // Frame the jar by height; on very narrow canvases make sure the halo fits.
    fill = h < 440 ? 0.74 : 0.64;
    const byH = 1 / fill / (2 * Math.tan(THREE.MathUtils.degToRad(FOV / 2)));
    const byW = 1.7 / (2 * Math.tan(THREE.MathUtils.degToRad(FOV / 2)) * camera.aspect);
    camera.position.z = Math.max(byH, byW);
    camera.updateProjectionMatrix();
    moteMat.uniforms.uPx.value = dpr;
  };

  /**
   * progress: 0…1 through the story. time: seconds. Returns nothing; call render().
   */
  const update = (progress, time) => {
    const stepF = clamp(progress) * (KEYS.length - 1);
    const p = poseAt(stepF);

    let extra = 0;
    if (swapAnim) {
      const k = clamp((time - swapAnim.t0) / 0.9);
      const e = 1 - Math.pow(1 - k, 3);
      extra = TAU * e - TAU;
      // swap the label while the back of the jar faces the camera (half a turn)
      if (e >= 0.5 && swapAnim.pending) {
        jarMat.map = swapAnim.pending;
        jarMat.needsUpdate = true;
        swapAnim.pending = null;
      }
      if (k >= 1) swapAnim = null;
    }

    const idleY = reduced ? 0 : Math.sin(time * 1.1) * 0.018;
    const idleR = reduced ? 0 : Math.sin(time * 0.45) * 0.06;

    spin.rotation.y = -p.rotY + idleR + extra;
    jarRoot.rotation.z = p.tilt;
    jarRoot.scale.setScalar(p.scale);
    jarRoot.position.y = idleY;

    rings.scale.setScalar(p.scale * (1 + p.ring * 0.08));
    rings.rotation.z = reduced ? 0 : time * 0.12 + p.swirl * 2;
    ring.material.opacity = 0.12 + p.ring * 0.55;
    ring2.material.opacity = 0.05 + p.ring * 0.3;

    pool.material.opacity = 0.35 + p.glow * 0.55;
    pool.scale.set(1.3 + p.glow * 0.5, 0.65 + p.glow * 0.25, 1);

    rim.material.uniforms.uIntensity.value = 0.55 + p.glow * 0.6;

    const u = moteMat.uniforms;
    u.uTime.value = reduced ? 0 : time;
    u.uSwirl.value = p.swirl;
    u.uRise.value = p.rise;
    u.uSpread.value = p.spread;
  };

  const setVariant = async (next, time) => {
    if (next === variant) return;
    variant = next;
    const stamp = ++lastSwap;
    const tex = await makeTexture(next);
    if (stamp !== lastSwap) return; // a newer choice won
    if (reduced) {
      jarMat.map = tex;
      jarMat.needsUpdate = true;
      return;
    }
    swapAnim = { t0: time(), pending: tex };
  };

  const render = () => renderer.render(scene, camera);

  // Warm up: compile shaders now so the first visible frame does not stall.
  try {
    await renderer.compileAsync(scene, camera);
  } catch {
    /* older browsers: compiles on first render instead */
  }

  // Build the second label while the browser is idle, so the toggle is instant.
  makeTexture("buffalo").catch(() => {});

  const dispose = () => {
    renderer.dispose();
    [bodyGeo, lidGeo, full, moteGeo, pool.geometry, ring.geometry, ring2.geometry].forEach((g) => g.dispose());
    [jarMat, moteMat, rim.material, pool.material, ring.material, ring2.material].forEach((m) => m.dispose());
    Object.values(textures).forEach((t) => t.dispose());
    pool.material.map?.dispose();
  };

  return { resize, update, render, setVariant, dispose };
}
