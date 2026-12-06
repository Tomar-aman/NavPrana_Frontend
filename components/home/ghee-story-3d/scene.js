/**
 * Three.js scene for the "Option 2" ghee story:
 *   1. The NavPrana ghee jar arrives upright on a glowing gold pedestal ring.
 *   2. Its metallic lid unscrews, lifts off, and descends smoothly onto its own
 *      pedestal ring beside the jar, revealing the golden ghee inside.
 *   3. A brass-gold spoon glides into the open jar, scoops rich danedar ghee
 *      with a shimmering droplet, and lifts it into hero focus alongside the jar.
 *
 * Scroll-driven via update(progress, time) — the caller owns the rAF loop.
 */
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { buildJarTexture, NP_LID_Y, TAU, clamp, lerp } from "../scroll-showcase/engine";

const ASSET = "/navprana-showcase";
const FOV = 20;
const LID_PIVOT_Y = 0.44;

const smooth = (t) => t * t * (3 - 2 * t);
const seg = (v, a, b) => smooth(clamp((v - a) / (b - a)));

const loadImage = (src) =>
  new Promise((res, rej) => {
    const img = new Image();
    img.decoding = "async";
    img.onload = () => res(img);
    img.onerror = rej;
    img.src = src;
  });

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

/** Jar geometry from jar.glb: normalised to height 1, cylindrical UVs, split into body + centered lid. */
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
  // Shift lid vertices around its own center so it rotates & rests cleanly on the floor
  lidGeo.translate(0, -LID_PIVOT_Y, 0);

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

const GHEE_TINTS = {
  cow: { color: 0xf1b027, emissive: 0x4b2a00 },
  buffalo: { color: 0xeadfc1, emissive: 0x2d2616 },
};

export async function createGheeScene(canvas, { reduced = false, fontFamily = "Inter, system-ui, sans-serif" } = {}) {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    powerPreference: "high-performance",
  });
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.06;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new RoomEnvironment();
  const pmremRT = pmrem.fromScene(envScene, 0.04);
  scene.environment = pmremRT.texture;
  envScene.dispose();
  pmrem.dispose();

  const ambient = new THREE.AmbientLight(0xfff4db, 0.65);
  const keyLight = new THREE.DirectionalLight(0xfff1cc, 2.0);
  keyLight.position.set(-2.5, 4.5, 5);
  const rimLight = new THREE.DirectionalLight(0xf3c96a, 1.2);
  rimLight.position.set(3.5, 2.2, -2.5);
  const warmSpot = new THREE.PointLight(0xffd77d, 1.3, 6);
  warmSpot.position.set(-0.2, 0.7, 2.1);
  scene.add(ambient, keyLight, rimLight, warmSpot);

  const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 50);
  camera.position.set(0, 0, 5);

  const world = new THREE.Group();
  scene.add(world);

  const disposables = { geos: [], mats: [], texs: [] };
  const trackGeo = (g) => {
    disposables.geos.push(g);
    return g;
  };
  const trackMat = (m) => {
    disposables.mats.push(m);
    return m;
  };

  /* Main jar pedestal glow + dual concentric rings */
  const shadowTex = radialTexture([
    [0, "rgba(0,0,0,0.62)"],
    [0.5, "rgba(0,0,0,0.28)"],
    [1, "rgba(0,0,0,0)"],
  ]);
  disposables.texs.push(shadowTex);
  const poolTex = radialTexture([
    [0, "rgba(240,205,120,0.9)"],
    [0.35, "rgba(200,150,60,0.35)"],
    [1, "rgba(0,0,0,0)"],
  ]);
  disposables.texs.push(poolTex);

  const makePedestal = () => {
    const group = new THREE.Group();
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
    pool.scale.set(1.4, 0.7, 1);

    // soft contact shadow so the object sits on the surface instead of floating
    const shadow = new THREE.Mesh(
      trackGeo(new THREE.PlaneGeometry(1, 1)),
      trackMat(
        new THREE.MeshBasicMaterial({
          map: shadowTex,
          transparent: true,
          depthWrite: false,
          toneMapped: false,
        }),
      ),
    );
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = -0.508;
    shadow.scale.set(0.74, 0.34, 1);
    shadow.renderOrder = -1;

    const rMat1 = trackMat(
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
    const rMat2 = trackMat(rMat1.clone());
    const ring1 = new THREE.Mesh(trackGeo(new THREE.RingGeometry(0.46, 0.466, 128)), rMat1);
    const ring2 = new THREE.Mesh(trackGeo(new THREE.RingGeometry(0.58, 0.584, 128)), rMat2);
    const rings = new THREE.Group();
    rings.add(ring1, ring2);
    rings.rotation.x = -1.28;
    rings.position.y = -0.5;
    group.add(shadow, pool, rings);
    return { group, pool, rings, rMat1, rMat2, shadow };
  };

  const jarPedestal = makePedestal();
  const lidPedestal = makePedestal();
  lidPedestal.rings.scale.setScalar(0.68);
  lidPedestal.pool.scale.set(0.92, 0.46, 1);
  world.add(jarPedestal.group, lidPedestal.group);

  /* Gold motes, animated entirely on the GPU */
  const MOTES = reduced ? 90 : 260;
  const seeds = new Float32Array(MOTES * 4);
  const sizes = new Float32Array(MOTES);
  for (let i = 0; i < MOTES; i++) {
    seeds[i * 4] = Math.random() * TAU;
    seeds[i * 4 + 1] = 0.34 + Math.pow(Math.random(), 0.7) * 0.9;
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
        uColor: { value: new THREE.Color(0xf0d28a) },
        uOpacity: { value: 1 },
      },
    }),
  );
  const motes = new THREE.Points(moteGeo, moteMat);
  motes.frustumCulled = false;
  world.add(motes);

  /* The Jar + Open Interior + Separate Lid */
  const jarRoot = new THREE.Group();
  const jarSpin = new THREE.Group();
  jarRoot.add(jarSpin);
  world.add(jarRoot);

  const [photo, gltf] = await Promise.all([
    loadImage(`${ASSET}/jar-photo.jpg`),
    new GLTFLoader().loadAsync(`${ASSET}/jar.glb`),
  ]);
  const { bodyGeo, lidGeo, full } = jarGeometry(gltf);
  trackGeo(bodyGeo);
  trackGeo(lidGeo);
  trackGeo(full);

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
    disposables.texs.push(tex);
    return tex;
  };

  const jarMat = trackMat(new THREE.MeshBasicMaterial({ map: await makeTexture("cow"), toneMapped: false, transparent: true, opacity: 0 }));
  const body = new THREE.Mesh(bodyGeo, jarMat);
  jarSpin.add(body);

  /* Jar interior when lid opens: glass rim, dark neck wall, glossy ghee surface */
  const gheeMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: GHEE_TINTS.cow.color,
      emissive: GHEE_TINTS.cow.emissive,
      emissiveIntensity: 0.28,
      roughness: 0.14,
      metalness: 0.04,
      clearcoat: 1.0,
      clearcoatRoughness: 0.1,
    }),
  );
  const glassNeckMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xc29b45,
      roughness: 0.2,
      metalness: 0.35,
      side: THREE.DoubleSide,
    }),
  );
  const rimCollar = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.228, 0.013, 12, 48)), glassNeckMat);
  rimCollar.rotation.x = Math.PI / 2;
  rimCollar.position.y = NP_LID_Y - 0.002;

  const innerWall = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.224, 0.242, 0.12, 40, 1, true)),
    trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x3b2609,
        roughness: 0.35,
        metalness: 0.1,
        side: THREE.BackSide,
      }),
    ),
  );
  innerWall.position.y = 0.325;

  const jarGheePool = new THREE.Mesh(trackGeo(new THREE.CircleGeometry(0.236, 48)), gheeMat);
  jarGheePool.rotation.x = -Math.PI / 2;
  jarGheePool.position.y = 0.31;

  const jarRipple = new THREE.Mesh(
    trackGeo(new THREE.RingGeometry(0.05, 0.075, 40)),
    trackMat(
      new THREE.MeshBasicMaterial({
        color: 0xffe394,
        transparent: true,
        opacity: 0,
        side: THREE.DoubleSide,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    ),
  );
  jarRipple.rotation.x = -Math.PI / 2;
  jarRipple.position.y = 0.314;

  jarSpin.add(rimCollar, innerWall, jarGheePool, jarRipple);

  /* Gold rim light shell around jar body */
  const rim = new THREE.Mesh(
    bodyGeo,
    trackMat(
      new THREE.ShaderMaterial({
        vertexShader: RIM_VERT,
        fragmentShader: RIM_FRAG,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: {
          uColor: { value: new THREE.Color(0xf3c96a) },
          uIntensity: { value: 0.85 },
        },
      }),
    ),
  );
  rim.scale.setScalar(1.012);
  jarSpin.add(rim);

  /* Lid Group (independent in world space once unscrewed) */
  const lidGroup = new THREE.Group();
  const lidMesh = new THREE.Mesh(lidGeo, jarMat);
  const lidUnderMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x8b6a2c,
      roughness: 0.38,
      metalness: 0.72,
    }),
  );
  const lidUnderside = new THREE.Mesh(trackGeo(new THREE.CircleGeometry(0.232, 40)), lidUnderMat);
  lidUnderside.rotation.x = Math.PI / 2;
  lidUnderside.position.y = -0.05;
  // Once the lid is off the jar it becomes a real brass cap (lathe + knurled
  // edge + polished top), lit by the environment. While it is still screwed on,
  // the photographic lid is shown so the closed jar matches the product photo.
  const capMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xcfa24a,
      metalness: 1,
      roughness: 0.26,
      clearcoat: 0.4,
      clearcoatRoughness: 0.2,
      envMapIntensity: 1.7,
      side: THREE.DoubleSide,
    }),
  );
  const capProfile = [
    [0.0, 0.058],
    [0.14, 0.058],
    [0.166, 0.0565],
    [0.2, 0.051],
    [0.226, 0.04],
    [0.2375, 0.028],
    [0.2385, 0.0],
    [0.2385, -0.04],
    [0.2345, -0.0555],
    [0.215, -0.0575],
  ].map(([r, y]) => new THREE.Vector2(r, y));
  const capGeo = trackGeo(new THREE.LatheGeometry(capProfile, 180));
  {
    // knurled grip: ridges around the side wall
    const pos = capGeo.attributes.position;
    for (let k = 0; k < pos.count; k++) {
      const x = pos.getX(k);
      const y = pos.getY(k);
      const z = pos.getZ(k);
      const r = Math.hypot(x, z);
      if (r > 0.232 && y < 0.03 && y > -0.052) {
        const ang = Math.atan2(z, x);
        const bump = 1 + 0.0105 * Math.pow(Math.abs(Math.sin(ang * 45)), 0.7);
        pos.setXYZ(k, x * bump, y, z * bump);
      }
    }
    capGeo.computeVertexNormals();
  }
  const lidCap = new THREE.Mesh(capGeo, capMat);
  const capGroove = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.15, 0.0028, 8, 96)), trackMat(
    new THREE.MeshPhysicalMaterial({ color: 0x8a6420, metalness: 1, roughness: 0.4, envMapIntensity: 1.2 }),
  ));
  capGroove.rotation.x = Math.PI / 2;
  capGroove.position.y = 0.0585;
  lidCap.add(capGroove);
  lidCap.visible = false;
  lidGroup.add(lidMesh, lidCap, lidUnderside);
  world.add(lidGroup);

  /* Gold spoon: lathe bowl, tapered flat handle swept along a curve, finial.
     Polished PBR metal, lit by the RoomEnvironment, so it picks up real reflections. */
  const spoonGroup = new THREE.Group();
  const spoonMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xdcb45c,
      roughness: 0.2,
      metalness: 1,
      clearcoat: 0.35,
      clearcoatRoughness: 0.18,
      envMapIntensity: 1.5,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 1,
    }),
  );

  const BOWL_R = 0.058;
  const BOWL_D = 0.03;
  const BOWL_STRETCH = 1.42;
  const bowlProfile = [];
  for (let i = 0; i <= 18; i++) {
    const a2 = (i / 18) * (Math.PI / 2);
    bowlProfile.push(new THREE.Vector2(Math.max(0.0001, BOWL_R * Math.cos(a2)), -BOWL_D * Math.sin(a2)));
  }
  const bowl = new THREE.Mesh(trackGeo(new THREE.LatheGeometry(bowlProfile, 56)), spoonMat);
  bowl.scale.set(BOWL_STRETCH, 1, 1);
  const bowlLip = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(BOWL_R, 0.0024, 10, 64)), spoonMat);
  bowlLip.rotation.x = Math.PI / 2;
  bowlLip.scale.set(BOWL_STRETCH, 1, 1);

  // Handle: flat, tapered, widening toward the end like a real serving spoon
  const handleCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(BOWL_R * BOWL_STRETCH - 0.006, -0.006, 0),
    new THREE.Vector3(0.17, 0.004, 0),
    new THREE.Vector3(0.33, 0.04, 0),
    new THREE.Vector3(0.5, 0.098, 0),
    new THREE.Vector3(0.62, 0.15, 0),
  ]);
  const HN = 56;
  const HM = 14;
  const hPos = [];
  const hIdx = [];
  for (let i = 0; i <= HN; i++) {
    const t = i / HN;
    const c = handleCurve.getPoint(t);
    const tan = handleCurve.getTangent(t);
    const nrm = new THREE.Vector3(-tan.y, tan.x, 0).normalize(); // thickness direction
    const width = 0.0085 + 0.011 * Math.pow(t, 1.6) + 0.004 * Math.exp(-Math.pow((t - 1) / 0.06, 2)); // z half-width
    const thick = 0.0032 - 0.0008 * t;
    for (let j = 0; j < HM; j++) {
      const ang = (j / HM) * TAU;
      const cz = Math.cos(ang) * width;
      const cy = Math.sin(ang) * thick;
      hPos.push(c.x + nrm.x * cy, c.y + nrm.y * cy, c.z + cz);
    }
  }
  for (let i = 0; i < HN; i++) {
    for (let j = 0; j < HM; j++) {
      const a0 = i * HM + j;
      const a1 = i * HM + ((j + 1) % HM);
      const b0 = (i + 1) * HM + j;
      const b1 = (i + 1) * HM + ((j + 1) % HM);
      hIdx.push(a0, b0, a1, a1, b0, b1);
    }
  }
  const handleGeo = trackGeo(new THREE.BufferGeometry());
  handleGeo.setAttribute("position", new THREE.Float32BufferAttribute(hPos, 3));
  handleGeo.setIndex(hIdx);
  handleGeo.computeVertexNormals();
  const handle = new THREE.Mesh(handleGeo, spoonMat);

  // end cap of the handle: a small flattened bead
  const endPt = handleCurve.getPoint(1);
  const finial = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.0165, 24, 16)), spoonMat);
  finial.scale.set(1.35, 0.3, 1.1);
  finial.position.copy(endPt);
  finial.rotation.z = Math.atan2(handleCurve.getTangent(1).y, handleCurve.getTangent(1).x);

  // Ghee in the bowl: a shallow glossy dome that fills it to the lip
  const SG_BASE = new THREE.Vector3(BOWL_STRETCH, 1, 1);
  const spoonGheeMat = trackMat(gheeMat.clone());
  spoonGheeMat.transparent = true;
  const CAP_RS = 0.11;
  const CAP_TH = Math.asin((BOWL_R * 0.97) / CAP_RS);
  const spoonGhee = new THREE.Mesh(
    trackGeo(new THREE.SphereGeometry(CAP_RS, 48, 20, 0, TAU, 0, CAP_TH)),
    spoonGheeMat,
  );
  spoonGhee.scale.copy(SG_BASE);
  spoonGhee.position.y = -0.0016 - CAP_RS * Math.cos(CAP_TH) + 0.0028;

  // Ghee drop hanging off the front of the bowl
  const drop = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.0155, 20, 14)), spoonGheeMat);
  drop.scale.set(0.85, 1.35, 0.85);
  drop.position.set(-0.07, -0.03, 0);

  spoonGroup.add(bowl, bowlLip, handle, finial, spoonGhee, drop);
  world.add(spoonGroup);

  /* The thread of ghee that stretches between jar and spoon as it lifts out,
     thins in the middle, and snaps. A lathe with an hourglass profile. */
  const strandProfile = [];
  for (let i = 0; i <= 14; i++) {
    const y = i / 14 - 0.5;
    strandProfile.push(new THREE.Vector2(0.0075 * (0.22 + 0.78 * Math.pow(Math.abs(y * 2), 2.2)), y));
  }
  const strand = new THREE.Mesh(trackGeo(new THREE.LatheGeometry(strandProfile, 14)), spoonGheeMat);
  strand.visible = false;
  world.add(strand);
  const _tmpA = new THREE.Vector3();
  const _tmpB = new THREE.Vector3();

  let variant = "cow";
  let swapAnim = null;
  let lastSwap = 0;

  const SPOON_K = 1.32;
  let baseZ = 5;
  const resize = (w, h, dpr) => {
    renderer.setPixelRatio(dpr);
    renderer.setSize(w, h, false);
    camera.aspect = w / Math.max(h, 1);
    const byH = 1.28 / (2 * Math.tan(THREE.MathUtils.degToRad(FOV / 2)));
    const byW = 1.9 / (2 * Math.tan(THREE.MathUtils.degToRad(FOV / 2)) * camera.aspect);
    baseZ = Math.max(byH, byW);
    camera.position.set(0, Math.sin(0.1) * baseZ, Math.cos(0.1) * baseZ);
    camera.updateProjectionMatrix();
    moteMat.uniforms.uPx.value = dpr;
  };

  /**
   * progress: 0..1 across all 5 steps:
   *   0.00 - 0.16 : Jar enters upright on the pedestal
   *   0.16 - 0.42 : Lid unscrews, rises, arcs left, and lands on floor ring
   *   0.42 - 0.68 : Spoon enters, dips into jar, scoops golden ghee, lifts out
   *   0.68 - 0.86 : Hero close-up of spoon with golden ghee + open jar
   *   0.86 - 1.00 : Clean final showcase with front-facing jar + spoon + lid
   */
  const update = (progress, time) => {
    const p = clamp(progress);

    // 1. Jar horizontal & pose choreography
    // The jar emerges from the dark at the back of the stage and comes forward.
    const enterT = 0.3 + 0.7 * seg(p, 0.0, 0.14);
    const jarZ = lerp(-2.8, 0, 1 - Math.pow(1 - enterT, 3));
    const shiftRightT = seg(p, 0.12, 0.24);
    const finalCenterT = seg(p, 0.86, 0.98);
    const jarX = lerp(0.12, 0.3, shiftRightT) - 0.12 * finalCenterT;
    const jarY = lerp(-0.18, 0, enterT);
    const jarScale = lerp(0.98, 1.06, enterT) + 0.05 * seg(p, 0.68, 0.84) - 0.02 * finalCenterT;
    const jarTiltX = 0.05 * seg(p, 0.22, 0.36) * (1 - seg(p, 0.84, 0.96));
    const jarTiltZ = lerp(-0.04, 0, shiftRightT);

    // The jar never turns with the scroll: the label always faces the viewer.

    let swapPulse = 0;
    if (swapAnim) {
      const k = clamp((time - swapAnim.t0) / 0.7);
      const e = 1 - Math.pow(1 - k, 3);
      swapPulse = Math.sin(Math.PI * k);
      if (k >= 0.5 && swapAnim.pending) {
        jarMat.map = swapAnim.pending;
        jarMat.needsUpdate = true;
        swapAnim.pending = null;
      }
      if (k >= 1) swapAnim = null;
    }

    const idleY = reduced ? 0 : Math.sin(time * 1.15) * 0.012;
    const idleR = reduced ? 0 : Math.sin(time * 0.5) * 0.04;

    const fadeIn = clamp((enterT - 0.3) / 0.7) * 0.8 + 0.2 * smooth(clamp(enterT * 1.2));
    jarMat.opacity = reduced ? 1 : Math.min(1, fadeIn * 1.15);
    const arrived = enterT >= 0.999;
    rimCollar.visible = innerWall.visible = jarGheePool.visible = arrived;

    jarRoot.position.set(jarX, jarY + idleY, jarZ);
    jarRoot.scale.setScalar(jarScale * (1 - 0.05 * swapPulse));
    jarRoot.rotation.set(jarTiltX, 0, jarTiltZ);
    jarSpin.rotation.y = idleR;

    // 2. Lid unscrew -> lift -> arc left -> descend onto floor ring
    const unscrewT = seg(p, 0.15, 0.26);
    const arcT = seg(p, 0.24, 0.42);
    const lidFinalShift = seg(p, 0.86, 0.98);
    const capOn = unscrewT > 0.03;
    lidCap.visible = capOn;
    lidMesh.visible = !capOn;
    lidUnderside.visible = capOn;

    if (arcT <= 0.001) {
      // Still sitting / unscrewing straight above the jar neck
      const liftY = 0.24 * unscrewT;
      lidGroup.position.set(
        jarX,
        jarY + idleY + (LID_PIVOT_Y + liftY) * jarScale,
        jarZ,
      );
      lidGroup.scale.setScalar(jarScale);
      lidGroup.rotation.set(jarTiltX * (1 - unscrewT), jarSpin.rotation.y + unscrewT * TAU * 1.8, jarTiltZ * (1 - unscrewT));
      lidMesh.material.opacity = jarMat.opacity;
    } else {
      // Smooth parabolic arc from above the jar down onto the left pedestal ring
      const startX = jarX;
      const startY = jarY + (LID_PIVOT_Y + 0.24) * jarScale;
      const endX = lerp(-0.44, -0.52, lidFinalShift);
      const endY = -0.445;
      const arcLift = Math.sin(Math.PI * arcT) * 0.28;

      lidGroup.position.set(
        lerp(startX, endX, arcT),
        lerp(startY, endY, arcT) + arcLift + (arcT > 0.92 ? idleY * 0.2 : 0),
        lerp(0, -0.1, arcT),
      );
      lidGroup.scale.setScalar(lerp(jarScale, 1.0, arcT));
      lidGroup.rotation.set(
        lerp(0, 0.16, arcT),
        jarSpin.rotation.y * (1 - arcT) + TAU * 1.8 * (1 - arcT) + 0.25 * arcT,
        lerp(0, -0.06, arcT) * (1 - arcT),
      );
    }

    // 3. Spoon enters -> dips into jar -> scoops golden ghee -> lifts to hero presentation
    const spoonInT = seg(p, 0.38, 0.5); // glide in, hover over the mouth
    const dipT = seg(p, 0.5, 0.57); // bowl sinks into the ghee
    const scoopT = seg(p, 0.56, 0.62); // drags, tips and fills
    const liftOutT = seg(p, 0.6, 0.69); // straight up out of the jar
    const heroT = seg(p, 0.69, 0.81); // carried to the side, bowl facing us
    const endT = seg(p, 0.86, 1.0);

    const spoonVisible = p > 0.39;
    spoonGroup.visible = spoonVisible;

    if (spoonVisible) {
      // The spoon only ever moves along paths that clear the jar wall:
      // down into the open mouth, straight back up, and only then sideways.
      const mouthX = jarX + 0.01;
      const ease = (t) => t * t * (3 - 2 * t);

      // A. glide in from the upper right and hover above the mouth
      let sx = lerp(0.92, mouthX, spoonInT);
      let sy = lerp(0.98, 0.76, spoonInT);
      let sz = lerp(0.32, 0.03, spoonInT);
      let srx = 0.12;
      let sry = 0;
      let srz = lerp(-0.9, -0.5, spoonInT);
      let sScale = 0.98;

      // B. sink the bowl into the ghee, below the rim
      sy = lerp(sy, 0.335, dipT);
      srz = lerp(srz, -0.34, dipT);

      // C. drag forward through the ghee and tip the bowl to fill it
      sx -= 0.04 * scoopT;
      srz -= 0.1 * scoopT;
      srx = lerp(srx, 0.04, scoopT);

      // D. lift straight out (the ghee thread stretches and thins)
      sy = lerp(sy, 0.9, ease(liftOutT));
      srz = lerp(srz, -0.42, liftOutT);

      // E. carry it to the left, level, bowl open toward the camera
      if (heroT > 0) {
        const e = ease(heroT);
        sx = lerp(sx, -0.3, e);
        sy = lerp(sy, 0.3 + (reduced ? 0 : Math.sin(time * 1.4) * 0.014), e);
        sz = lerp(sz, 0.5, e);
        srz = lerp(srz, 0.04, e);
        srx = lerp(srx, 0.42, e);
        sry = lerp(sry, 0.42 + (reduced ? 0 : Math.sin(time * 0.65) * 0.05), e);
        sScale = lerp(sScale, 1.16, e);
      }

      // F. settle for the final frame, beside the lid
      if (endT > 0) {
        const e = ease(endT);
        sx = lerp(sx, -0.5, e);
        sy = lerp(sy, 0.12 + (reduced ? 0 : Math.sin(time * 1.4) * 0.012), e);
        sz = lerp(sz, 0.34, e);
        sScale = lerp(sScale, 1.04, e);
      }

      spoonGroup.position.set(sx, sy, sz);
      spoonGroup.rotation.set(srx, sry, srz);
      spoonGroup.scale.setScalar(sScale * SPOON_K);

      const spoonOp = spoonInT;
      spoonMat.opacity = spoonOp;

      const gheeVis = scoopT;
      spoonGhee.visible = gheeVis > 0.01;
      spoonGhee.scale.set(SG_BASE.x * gheeVis, gheeVis, gheeVis);
      spoonGheeMat.opacity = gheeVis;

      const dropT = seg(p, 0.64, 0.78);
      drop.visible = dropT > 0.02;
      const dropBob = reduced ? 0 : Math.sin(time * 2.2) * 0.008;
      drop.position.set(-0.07, -0.034 + dropBob, 0);
      drop.scale.set(0.85 * dropT, (1.35 + (reduced ? 0 : Math.sin(time * 2.2) * 0.15)) * dropT, 0.85 * dropT);
    }

    // Ghee thread between the jar's surface and the spoon while it lifts out
    {
      const pull = seg(p, 0.585, 0.62);
      const thin = 1 - seg(p, 0.64, 0.7);
      const showStrand = spoonVisible && pull > 0.001 && thin > 0.02;
      strand.visible = showStrand;
      if (showStrand) {
        jarRoot.updateMatrixWorld(true);
        spoonGroup.updateMatrixWorld(true);
        jarRoot.localToWorld(_tmpA.set(0, 0.31, 0));
        spoonGroup.localToWorld(_tmpB.set(-0.02, -BOWL_D, 0));
        _tmpA.x = _tmpB.x;
        _tmpA.z = _tmpB.z;
        const len = Math.max(0.001, _tmpB.y - _tmpA.y);
        strand.position.set((_tmpA.x + _tmpB.x) / 2, (_tmpA.y + _tmpB.y) / 2, (_tmpA.z + _tmpB.z) / 2);
        const r = thin * (1.05 - 0.4 * seg(p, 0.62, 0.69));
        strand.scale.set(r, len, r);
      }
    }

    // Gentle push-in while the spoon works inside the jar
    {
      const push = 1 - 0.12 * seg(p, 0.4, 0.52) * (1 - seg(p, 0.66, 0.8));
      const elev = 0.1 + 0.3 * seg(p, 0.3, 0.46) * (1 - seg(p, 0.74, 0.92));
      const dist = baseZ * push;
      camera.position.set(0, Math.sin(elev) * dist, Math.cos(elev) * dist);
      camera.lookAt(0, 0.08 + 0.04 * seg(p, 0.4, 0.56), 0);
    }

    // Ghee pool ripple when spoon dips in
    const ripplePulse = Math.sin(Math.PI * seg(p, 0.48, 0.62));
    jarRipple.material.opacity = ripplePulse * 0.55;
    jarRipple.scale.setScalar(0.8 + ripplePulse * 1.8);

    // 4. Pedestals & concentric rings
    jarPedestal.group.position.set(jarX, 0, jarZ);
    jarPedestal.rings.scale.setScalar(jarScale * (0.96 + shiftRightT * 0.05));
    jarPedestal.rings.rotation.z = reduced ? 0 : time * 0.14;
    jarPedestal.rMat1.opacity = (0.24 + 0.3 * seg(p, 0.2, 0.7)) * jarMat.opacity;
    jarPedestal.rMat2.opacity = (0.1 + 0.18 * seg(p, 0.2, 0.7)) * jarMat.opacity;
    jarPedestal.shadow.material.opacity = jarMat.opacity;

    const lidFloorAlpha = seg(p, 0.3, 0.44);
    lidPedestal.group.position.x = lerp(-0.44, -0.52, lidFinalShift);
    lidPedestal.rings.rotation.z = reduced ? 0 : -time * 0.12;
    lidPedestal.rMat1.opacity = 0.28 * lidFloorAlpha;
    lidPedestal.rMat2.opacity = 0.14 * lidFloorAlpha;
    lidPedestal.pool.material.opacity = 0.55 * lidFloorAlpha;
    lidPedestal.shadow.material.opacity = lidFloorAlpha;
    lidPedestal.shadow.scale.set(0.5, 0.23, 1);

    // 5. Gold motes & rim glow
    const glow = 0.58 + 0.38 * Math.sin(Math.PI * clamp(p * 1.1));
    jarPedestal.pool.material.opacity = (0.4 + glow * 0.45) * jarMat.opacity;
    rim.material.uniforms.uIntensity.value = (0.55 + glow * 0.5) * jarMat.opacity;

    const u = moteMat.uniforms;
    u.uTime.value = reduced ? 0 : time;
    u.uSwirl.value = 0.08 + 0.65 * seg(p, 0.25, 0.75) * (1 - 0.5 * seg(p, 0.85, 1.0));
    u.uRise.value = 0.06 + 0.24 * seg(p, 0.4, 0.8);
    u.uSpread.value = 0.92 + 0.22 * seg(p, 0.5, 1.0);
  };

  const setVariant = async (next, time) => {
    if (next === variant) return;
    variant = next;
    const tint = GHEE_TINTS[next] || GHEE_TINTS.cow;
    gheeMat.color.setHex(tint.color);
    gheeMat.emissive.setHex(tint.emissive);
    spoonGheeMat.color.setHex(tint.color);
    spoonGheeMat.emissive.setHex(tint.emissive);

    const stamp = ++lastSwap;
    const tex = await makeTexture(next);
    if (stamp !== lastSwap) return;
    if (reduced) {
      jarMat.map = tex;
      jarMat.needsUpdate = true;
      return;
    }
    swapAnim = { t0: time(), pending: tex };
  };

  const render = () => renderer.render(scene, camera);

  try {
    await renderer.compileAsync(scene, camera);
  } catch {
    /* compiles on first render for older WebGL contexts */
  }

  makeTexture("buffalo").catch(() => {});

  const dispose = () => {
    renderer.dispose();
    pmremRT.dispose();
    disposables.geos.forEach((g) => g.dispose());
    disposables.mats.forEach((m) => m.dispose());
    disposables.texs.forEach((t) => t.dispose());
  };

  return { resize, update, render, setVariant, dispose };
}
