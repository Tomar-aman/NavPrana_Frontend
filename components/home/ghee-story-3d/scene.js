/**
 * Three.js scene for the "Option 2" ghee story: the NavPrana jar (a photo-
 * textured 3D model, jar-3d.glb) on a glowing gold pedestal.
 *
 *   - It emerges from the dark at the back of the stage and comes forward,
 *     fading in, over the first part of the scroll.
 *   - From then on it turns with the scroll (two full turns across the whole
 *     section, ending label-to-camera) with a slow drift on top.
 *   - Nothing opens or moves apart: it is only the jar, turning in the light.
 *
 * Scroll-driven through update(progress, time); the caller owns the rAF loop.
 */
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { TAU, clamp, lerp } from "../scroll-showcase/engine";

const ASSET = "/navprana-showcase";
const FOV = 20;

const smooth = (t) => t * t * (3 - 2 * t);
const seg = (v, a, b) => smooth(clamp((v - a) / (b - a)));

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

const MOTE_VERT = /* glsl */ `
  attribute vec4 aSeed;   // angle, radius, start height, speed
  attribute float aSize;
  uniform float uTime;
  uniform float uSwirl;
  uniform float uRise;
  uniform float uSpread;
  uniform float uPx;
  uniform float uFade;
  varying float vAlpha;
  void main() {
    float ang = aSeed.x + uTime * (0.06 + uSwirl * 1.6) * aSeed.w;
    float r = aSeed.y * uSpread;
    float y = mod(aSeed.z + uTime * (0.03 + uRise) * aSeed.w + 0.95, 1.9) - 0.95;
    vec3 p = vec3(cos(ang) * r, y, sin(ang) * r);
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = aSize * uPx * (4.5 / -mv.z);
    vAlpha = smoothstep(0.95, 0.45, abs(y)) * (0.35 + 0.65 * fract(aSeed.w * 7.31)) * uFade;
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

export async function createGheeScene(canvas, { reduced = false } = {}) {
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
  camera.position.set(0, 0.5, 5);
  camera.lookAt(0, 0.04, 0);

  const world = new THREE.Group();
  scene.add(world);

  const disposables = { geos: [], mats: [], texs: [] };
  const trackGeo = (g) => (disposables.geos.push(g), g);
  const trackMat = (m) => (disposables.mats.push(m), m);

  /* ---- floor: contact shadow, gold glow, two slow rings ---- */
  const shadowTex = radialTexture([
    [0, "rgba(0,0,0,0.65)"],
    [0.5, "rgba(0,0,0,0.3)"],
    [1, "rgba(0,0,0,0)"],
  ]);
  const poolTex = radialTexture([
    [0, "rgba(240,205,120,0.9)"],
    [0.35, "rgba(200,150,60,0.35)"],
    [1, "rgba(0,0,0,0)"],
  ]);
  disposables.texs.push(shadowTex, poolTex);

  const floor = new THREE.Group();
  const shadow = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(1, 1)),
    trackMat(new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false, toneMapped: false })),
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = -0.508;
  shadow.scale.set(0.8, 0.36, 1);
  shadow.renderOrder = -1;
  const pool = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(1, 1)),
    trackMat(
      new THREE.MeshBasicMaterial({
        map: poolTex,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        toneMapped: false,
      }),
    ),
  );
  pool.rotation.x = -Math.PI / 2;
  pool.position.y = -0.52;
  pool.scale.set(1.5, 0.75, 1);
  const ringMat1 = trackMat(
    new THREE.MeshBasicMaterial({
      color: 0xe2c47a,
      transparent: true,
      opacity: 0.3,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      toneMapped: false,
    }),
  );
  const ringMat2 = trackMat(ringMat1.clone());
  const rings = new THREE.Group();
  rings.add(
    new THREE.Mesh(trackGeo(new THREE.RingGeometry(0.46, 0.466, 128)), ringMat1),
    new THREE.Mesh(trackGeo(new THREE.RingGeometry(0.58, 0.584, 128)), ringMat2),
  );
  rings.rotation.x = -1.28;
  rings.position.y = -0.5;
  floor.add(shadow, pool, rings);
  world.add(floor);

  /* ---- gold motes, animated on the GPU ---- */
  const MOTES = reduced ? 90 : 240;
  const seeds = new Float32Array(MOTES * 4);
  const sizes = new Float32Array(MOTES);
  for (let i = 0; i < MOTES; i++) {
    seeds[i * 4] = Math.random() * TAU;
    seeds[i * 4 + 1] = 0.36 + Math.pow(Math.random(), 0.7) * 0.9;
    seeds[i * 4 + 2] = Math.random() * 1.9 - 0.95;
    seeds[i * 4 + 3] = 0.5 + Math.random();
    sizes[i] = 3 + Math.random() * 6.5;
  }
  const moteGeo = trackGeo(new THREE.BufferGeometry());
  moteGeo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(MOTES * 3), 3));
  moteGeo.setAttribute("aSeed", new THREE.BufferAttribute(seeds, 4));
  moteGeo.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));
  const moteMat = trackMat(
    new THREE.ShaderMaterial({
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
        uFade: { value: 0 },
        uColor: { value: new THREE.Color(0xf0d28a) },
        uOpacity: { value: 1 },
      },
    }),
  );
  const motes = new THREE.Points(moteGeo, moteMat);
  motes.frustumCulled = false;
  world.add(motes);

  /* ---- the jar: jar-3d.glb, normalised to height 1 and centred ---- */
  const gltf = await new GLTFLoader().loadAsync(`${ASSET}/jar-3d.glb`);
  const model = gltf.scene;
  const box = new THREE.Box3().setFromObject(model);
  const size = box.getSize(new THREE.Vector3());
  const center = box.getCenter(new THREE.Vector3());
  model.position.sub(center);
  const pivot = new THREE.Group(); // spins
  pivot.add(model);
  pivot.scale.setScalar(1 / size.y);
  const jarRoot = new THREE.Group(); // moves, scales, fades
  jarRoot.add(pivot);
  world.add(jarRoot);

  // Each of the four quarter-meshes is an open surface of revolution. Make every
  // triangle face outward (some quarters are wound the other way), so the jar can
  // be drawn single-sided: with both sides drawn, the white photo background on
  // the inside of the far wall showed under the jar like a disc.
  const faceOutward = (geo) => {
    const pos = geo.attributes.position;
    const idx = geo.index;
    if (!idx) return;
    const A = new THREE.Vector3();
    const B = new THREE.Vector3();
    const C = new THREE.Vector3();
    let sum = 0;
    for (let t = 0; t < idx.count; t += 3 * 37) {
      A.fromBufferAttribute(pos, idx.getX(t));
      B.fromBufferAttribute(pos, idx.getX(t + 1));
      C.fromBufferAttribute(pos, idx.getX(t + 2));
      const n = B.clone().sub(A).cross(C.clone().sub(A));
      const mid = A.clone().add(B).add(C).multiplyScalar(1 / 3);
      sum += n.x * mid.x + n.z * mid.z;
    }
    if (sum < 0) {
      for (let t = 0; t < idx.count; t += 3) {
        const b = idx.getX(t + 1);
        idx.setX(t + 1, idx.getX(t + 2));
        idx.setX(t + 2, b);
      }
      idx.needsUpdate = true;
    }
  };

  const jarMats = [];
  model.traverse((o) => {
    if (!o.isMesh) return;
    faceOutward(o.geometry);
    const src = o.material;
    // The texture is a studio photograph with its lighting already in it, so it
    // is shown unlit (and the baked vertex shading is kept) rather than lit twice.
    const m = trackMat(
      new THREE.MeshBasicMaterial({
        map: src.map,
        vertexColors: !!o.geometry.attributes.color,
        side: THREE.FrontSide,
        transparent: true,
        opacity: 0,
        toneMapped: false,
      }),
    );
    // The photo's own white floor reflection is wrapped around the very bottom
    // of the mesh and showed as a pale flare under the jar: drop near-white
    // texels there (and only there).
    m.onBeforeCompile = (sh) => {
      sh.vertexShader = sh.vertexShader
        .replace("#include <common>", "#include <common>\nvarying float vLocalY;")
        .replace("#include <begin_vertex>", "#include <begin_vertex>\nvLocalY = position.y;");
      sh.fragmentShader = sh.fragmentShader
        .replace("#include <common>", "#include <common>\nvarying float vLocalY;")
        .replace(
          "#include <map_fragment>",
          "#include <map_fragment>\nif (vLocalY < -1.0 && min(diffuseColor.r, min(diffuseColor.g, diffuseColor.b)) > 0.26 && max(diffuseColor.r, max(diffuseColor.g, diffuseColor.b)) - min(diffuseColor.r, min(diffuseColor.g, diffuseColor.b)) < 0.09) discard;",
        );
    };
    if (m.map) {
      m.map.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
      disposables.texs.push(m.map);
    }
    o.material = m;
    o.frustumCulled = false;
    jarMats.push(m);
    disposables.geos.push(o.geometry);
  });

  let baseZ = 5;
  const resize = (w, h, dpr) => {
    renderer.setPixelRatio(dpr);
    renderer.setSize(w, h, false);
    camera.aspect = w / Math.max(h, 1);
    const half = Math.tan(THREE.MathUtils.degToRad(FOV / 2));
    const byH = 0.92 / (2 * half);
    const byW = 1.25 / (2 * half * camera.aspect);
    baseZ = Math.max(byH, byW);
    camera.position.set(0, Math.sin(0.11) * baseZ, Math.cos(0.11) * baseZ);
    camera.lookAt(0, 0.04, 0);
    camera.updateProjectionMatrix();
    moteMat.uniforms.uPx.value = dpr;
  };

  /**
   * progress 0..1 across the five steps:
   *   0.00 - 0.14  the jar comes forward out of the dark and fades in
   *   whole range  it turns: two full turns, landing label-to-camera at 1.0
   */
  const update = (progress, time) => {
    const p = clamp(progress);

    // arrival: starts partly there so the stage is never empty
    const enter = 0.3 + 0.7 * seg(p, 0, 0.14);
    const ease = 1 - Math.pow(1 - enter, 3);
    const z = lerp(-2.8, 0, ease);
    const fade = reduced ? 1 : Math.min(1, clamp((enter - 0.3) / 0.7) * 0.8 + 0.2 * smooth(clamp(enter * 1.2))) * 1.15;
    const op = Math.min(1, fade);
    jarMats.forEach((m) => (m.opacity = op));

    // turning: scroll-driven, with a slow drift on top
    const spin = lerp(0, TAU * 2, smooth(p));
    const drift = reduced ? 0 : Math.sin(time * 0.5) * 0.05;
    const bob = reduced ? 0 : Math.sin(time * 1.15) * 0.012;
    pivot.rotation.y = -spin + drift;

    const scale = lerp(0.95, 1.02, ease) + 0.03 * Math.sin(Math.PI * smooth(p));
    jarRoot.position.set(0, lerp(-0.12, 0, ease) + bob, z);
    jarRoot.scale.setScalar(scale);
    jarRoot.rotation.set(0.04, 0, 0);

    // the floor comes forward with the jar
    floor.position.z = z;
    shadow.material.opacity = op;
    pool.material.opacity = (0.45 + 0.3 * Math.sin(Math.PI * clamp(p * 1.05))) * op;
    ringMat1.opacity = (0.24 + 0.28 * seg(p, 0.1, 0.6)) * op;
    ringMat2.opacity = (0.1 + 0.16 * seg(p, 0.1, 0.6)) * op;
    rings.rotation.z = reduced ? 0 : time * 0.14;

    const u = moteMat.uniforms;
    u.uTime.value = reduced ? 0 : time;
    u.uFade.value = op;
    u.uSwirl.value = 0.1 + 0.5 * Math.abs(Math.sin(p * Math.PI * 2));
    u.uRise.value = 0.07 + 0.12 * seg(p, 0.2, 0.8);
    u.uSpread.value = 0.95 + 0.2 * seg(p, 0.4, 1);
  };

  // The model is the cow ghee jar only; kept so the caller's API is unchanged.
  const setVariant = async () => {};

  const render = () => renderer.render(scene, camera);

  try {
    await renderer.compileAsync(scene, camera);
  } catch {
    /* compiles on first render on older browsers */
  }

  const dispose = () => {
    renderer.dispose();
    disposables.geos.forEach((g) => g.dispose());
    disposables.mats.forEach((m) => m.dispose());
    disposables.texs.forEach((t) => t.dispose());
  };

  return { resize, update, render, setVariant, dispose };
}
