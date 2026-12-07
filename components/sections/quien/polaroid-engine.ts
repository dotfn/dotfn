/**
 * Full-viewport interactive 3D Polaroid viewer in Three.js for #quien ("foto revelada").
 *
 * - Authentic dual instant-film proportions matching each real photograph:
 *   • Polaroid Wide (landscape 1.56:1 window, ~108×86 mm feel) for real landscape photos
 *     (1A Coast, 2A Hackathon, 3A Mardelplata.dev) so almost nothing gets cropped.
 *   • Polaroid 600 Square (1:1 window, 88×107 mm) for 4A Nico (400×400 portrait).
 * - Zoom-from-roll entrance & zoom-back-to-roll exit: projects the exact viewport
 *   coordinates of the clicked 35mm frame into Three.js world space so the Polaroid
 *   physically leaps out of the roll, zooms to center stage while developing, and
 *   folds smoothly back into the roll when dismissed.
 * - Satin paper grain cardstock vs recessed glossy mylar emulsion with a diagonal
 *   specular light sheen that glides across the surface as you tilt or swipe.
 */
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

export interface PolaroidScreenRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface PolaroidFrameData {
  id: string;
  frame: string;
  caption: string;
  story: string;
  src: string;
  position: string;
  aspect: 'landscape' | 'square';
  credit?: string;
  noteLabel: string;
}

export interface PolaroidOptions {
  frames: PolaroidFrameData[];
  initialIndex: number;
  originRect: PolaroidScreenRect | null;
  reducedMotion: boolean;
  fonts: {
    sans: string;
    mono: string;
    hand: string;
  };
  onSwipe: (delta: -1 | 1) => void;
  onDevelopChange: (developing: boolean) => void;
  onBackdropClick: () => void;
}

export interface PolaroidHandle {
  showFrame: (index: number, direction: -1 | 0 | 1) => void;
  replayDevelop: () => void;
  animateOut: (targetRect: PolaroidScreenRect | null) => Promise<void>;
  dispose: () => void;
}

interface PolaroidSpec {
  cardW: number;
  cardH: number;
  borderSide: number;
  borderTop: number;
  photoW: number;
  photoH: number;
  photoCenterY: number;
  frontCanvasW: number;
  frontCanvasH: number;
  photoCanvasW: number;
  photoCanvasH: number;
}

const CARD_D = 0.026;
const DEVELOP_SEC = 1.65;

const WIDE_SPEC: PolaroidSpec = (() => {
  const cardW = 2.48;
  const borderSide = 0.095;
  const borderTop = 0.095;
  const photoW = cardW - borderSide * 2; // 2.29
  const photoH = photoW / 1.56; // ~1.468 (true landscape Polaroid Wide ratio!)
  const chinH = 0.36;
  const cardH = borderTop + photoH + chinH; // ~1.923
  const photoCenterY = cardH / 2 - borderTop - photoH / 2;
  return {
    cardW,
    cardH,
    borderSide,
    borderTop,
    photoW,
    photoH,
    photoCenterY,
    frontCanvasW: 1200,
    frontCanvasH: Math.round(1200 * (cardH / cardW)),
    photoCanvasW: 1280,
    photoCanvasH: Math.round(1280 / 1.56),
  };
})();

const SQUARE_SPEC: PolaroidSpec = (() => {
  const cardH = 2.02;
  const cardW = cardH * (88 / 107); // ~1.66
  const borderSide = cardW * (4.5 / 88);
  const borderTop = cardH * (4.8 / 107);
  const photoW = cardW - borderSide * 2;
  const photoH = photoW;
  const photoCenterY = cardH / 2 - borderTop - photoH / 2;
  return {
    cardW,
    cardH,
    borderSide,
    borderTop,
    photoW,
    photoH,
    photoCenterY,
    frontCanvasW: 960,
    frontCanvasH: Math.round(960 * (cardH / cardW)),
    photoCanvasW: 1024,
    photoCanvasH: 1024,
  };
})();

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

function roundedRectShape(w: number, h: number, r: number): THREE.Shape {
  const s = new THREE.Shape();
  const hw = w / 2;
  const hh = h / 2;
  s.moveTo(-hw + r, -hh);
  s.lineTo(hw - r, -hh);
  s.quadraticCurveTo(hw, -hh, hw, -hh + r);
  s.lineTo(hw, hh - r);
  s.quadraticCurveTo(hw, hh, hw - r, hh);
  s.lineTo(-hw + r, hh);
  s.quadraticCurveTo(-hw, hh, -hw, hh - r);
  s.lineTo(-hw, -hh + r);
  s.quadraticCurveTo(-hw, -hh, -hw + r, -hh);
  return s;
}

function wrapLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number,
): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let current = '';
  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth || !current) {
      current = candidate;
    } else {
      lines.push(current);
      current = word;
      if (lines.length === maxLines - 1) break;
    }
  }
  if (current && lines.length < maxLines) {
    lines.push(current);
  }
  return lines;
}

function createPaperGrainTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  const img = ctx.createImageData(256, 256);
  const d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    const n = 136 + Math.floor((Math.random() - 0.5) * 34);
    d[i] = n;
    d[i + 1] = n;
    d[i + 2] = n;
    d[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3.2, 3.2);
  return tex;
}

function drawFrontCard(
  canvas: HTMLCanvasElement,
  spec: PolaroidSpec,
  frame: PolaroidFrameData,
  fonts: { sans: string; mono: string; hand: string },
) {
  const W = canvas.width;
  const H = canvas.height;
  const ctx = canvas.getContext('2d')!;

  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, '#f7f5f0');
  bg.addColorStop(0.55, '#f2efe9');
  bg.addColorStop(1, '#eae6de');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  for (let i = 0; i < 3000; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.22)' : 'rgba(60,55,48,0.025)';
    ctx.fillRect(Math.random() * W, Math.random() * H, 2, 2);
  }

  const padX = W * (spec.borderSide / spec.cardW);
  const padTop = H * (spec.borderTop / spec.cardH);
  const winW = W - padX * 2;
  const winH = H * (spec.photoH / spec.cardH);

  // Recessed paper lip bevel around the photo pocket
  ctx.save();
  ctx.fillStyle = '#141517';
  ctx.fillRect(padX, padTop, winW, winH);
  ctx.strokeStyle = 'rgba(20, 18, 15, 0.24)';
  ctx.lineWidth = 4;
  ctx.strokeRect(padX - 2, padTop - 2, winW + 4, winH + 4);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(padX - 3, padTop + winH + 3);
  ctx.lineTo(padX + winW + 3, padTop + winH + 3);
  ctx.lineTo(padX + winW + 3, padTop - 3);
  ctx.stroke();
  ctx.restore();

  const chinTop = padTop + winH;
  const chinH = H - chinTop;
  const marginX = padX + 4;

  // Handwritten emerald marker signature on the right of the chin
  ctx.save();
  ctx.font = `600 ${Math.round(chinH * 0.29)}px ${fonts.hand}`;
  ctx.fillStyle = '#157249';
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  const sigX = W - marginX - 6;
  const sigY = chinTop + chinH * 0.56;
  ctx.translate(sigX, sigY);
  ctx.rotate((-4 * Math.PI) / 180);
  ctx.fillText(frame.noteLabel, 0, 0);
  ctx.restore();

  const sigReserve = Math.max(130, Math.round(W * 0.165));
  const textMaxW = W - marginX * 2 - sigReserve;

  ctx.fillStyle = '#1e1d1a';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  const monoSize = Math.round(chinH * 0.125);
  ctx.font = `600 ${monoSize}px ${fonts.mono}`;
  const headerLine = frame.credit
    ? `${frame.frame} · ${frame.caption}  ·  ${frame.credit}`
    : `${frame.frame} · ${frame.caption}`;
  ctx.fillText(headerLine, marginX, chinTop + chinH * 0.20);

  ctx.fillStyle = '#57534c';
  const bodySize = Math.round(chinH * (spec === SQUARE_SPEC ? 0.104 : 0.118));
  ctx.font = `500 ${bodySize}px ${fonts.sans}`;
  const lines = wrapLines(ctx, frame.story, textMaxW, spec === SQUARE_SPEC ? 3 : 2);
  const lineStartY = chinTop + chinH * 0.44;
  const lineH = Math.round(bodySize * 1.34);
  lines.forEach((line, idx) => {
    ctx.fillText(line, marginX, lineStartY + idx * lineH);
  });
}

function createBackTexture(spec: PolaroidSpec, monoFont: string): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = Math.round(512 * (spec.cardH / spec.cardW));
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#1c1b19';
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.strokeStyle = 'rgba(255,255,255,0.06)';
  ctx.lineWidth = 2;
  ctx.strokeRect(20, 20, c.width - 40, c.height - 40);
  ctx.fillStyle = 'rgba(255,255,255,0.22)';
  ctx.font = `500 18px ${monoFont}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('● fn  ·  35 MM LAB PRINT', c.width / 2, c.height * 0.5);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function drawCroppedPhoto(
  canvas: HTMLCanvasElement,
  img: HTMLImageElement | null,
  position: string,
) {
  const W = canvas.width;
  const H = canvas.height;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#121316';
  ctx.fillRect(0, 0, W, H);
  if (!img) return;
  const parts = position.split(' ').map((v) => parseFloat(v) / 100);
  const ox = Number.isFinite(parts[0]) ? parts[0] : 0.5;
  const oy = Number.isFinite(parts[1]) ? parts[1] : 0.5;
  const scale = Math.max(W / img.naturalWidth, H / img.naturalHeight);
  const dw = img.naturalWidth * scale;
  const dh = img.naturalHeight * scale;
  ctx.drawImage(img, (W - dw) * ox, (H - dh) * oy, dw, dh);
}

function createPolaroidEmulsionMaterial(photoTex: THREE.CanvasTexture): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uMap: { value: photoTex },
      uDevelop: { value: 0 },
      uTilt: { value: new THREE.Vector2(0, 0) },
      uLightDir: { value: new THREE.Vector2(0.45, 0.55) },
      uOpacity: { value: 1 },
    },
    transparent: true,
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      varying vec3 vNormalView;
      varying vec3 vViewDir;

      void main() {
        vUv = uv;
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        vNormalView = normalize(normalMatrix * normal);
        vViewDir = normalize(-mvPos.xyz);
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform sampler2D uMap;
      uniform float uDevelop;
      uniform vec2 uTilt;
      uniform vec2 uLightDir;
      uniform float uOpacity;

      varying vec2 vUv;
      varying vec3 vNormalView;
      varying vec3 vViewDir;

      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
      }

      void main() {
        float blurAmt = (1.0 - smoothstep(0.08, 0.78, uDevelop)) * 0.008;
        vec3 raw = texture2D(uMap, vUv).rgb;
        if (blurAmt > 0.0005) {
          vec3 s1 = texture2D(uMap, vUv + vec2(blurAmt, 0.0)).rgb;
          vec3 s2 = texture2D(uMap, vUv - vec2(blurAmt, 0.0)).rgb;
          vec3 s3 = texture2D(uMap, vUv + vec2(0.0, blurAmt)).rgb;
          vec3 s4 = texture2D(uMap, vUv - vec2(0.0, blurAmt)).rgb;
          raw = (raw * 2.0 + s1 + s2 + s3 + s4) / 6.0;
        }

        // Authentic subtle Polaroid color science
        vec3 graded = pow(max(raw, vec3(0.0)), vec3(0.96, 0.98, 1.02));
        graded = mix(vec3(0.045, 0.052, 0.056), graded, 0.945);
        graded += vec3(0.014, 0.008, -0.004) * smoothstep(0.45, 1.0, dot(graded, vec3(0.333)));

        float edgeX = smoothstep(0.0, 0.028, vUv.x) * smoothstep(0.0, 0.028, 1.0 - vUv.x);
        float edgeY = smoothstep(0.0, 0.032, vUv.y) * smoothstep(0.0, 0.032, 1.0 - vUv.y);
        float pocketShadow = mix(0.84, 1.0, edgeX * edgeY);
        float radVig = 1.0 - smoothstep(0.44, 0.99, length(vUv - 0.5)) * 0.13;
        graded *= pocketShadow * radVig;

        float lum = dot(graded, vec3(0.299, 0.587, 0.114));
        vec3 unexposed = vec3(0.022, 0.026, 0.032);
        vec3 latentTint = mix(vec3(0.06, 0.09, 0.10), vec3(0.74, 0.70, 0.63), smoothstep(0.12, 0.92, lum));

        float emerge = smoothstep(0.04, 0.52, uDevelop);
        float chroma = smoothstep(0.26, 0.94, uDevelop);
        float settle = smoothstep(0.50, 1.0, uDevelop);

        vec3 color = mix(unexposed, latentTint, emerge);
        color = mix(color, graded, chroma);
        float chemWave = smoothstep(uDevelop * 1.35 - 0.35, uDevelop * 1.35 + 0.12, vUv.y);
        color = mix(color, mix(color, unexposed * 1.35, 0.45), chemWave * (1.0 - settle));

        float grain = (hash(vUv * 420.0) - 0.5) * 0.022;
        color += grain;

        // Crisp diagonal glossy mylar reflection reacting live to 3D tilt
        float diagCoord = (vUv.x * 0.68 + vUv.y * 0.92) - 0.84 - uTilt.x * 0.62 + uTilt.y * 0.48;
        float sharpReflect = smoothstep(-0.022, 0.016, diagCoord) * (1.0 - smoothstep(0.36, 0.92, diagCoord));
        float glareLine = exp(-pow((diagCoord - 0.025) * 11.0, 2.0));
        float fresnel = pow(1.0 - clamp(dot(normalize(vNormalView), normalize(vViewDir)), 0.0, 1.0), 2.8);
        vec3 lightVec = normalize(vec3(uLightDir.x + uTilt.x * 1.3, uLightDir.y - uTilt.y * 1.1, 1.25));
        vec3 halfVec = normalize(lightVec + normalize(vViewDir));
        float spec = pow(max(dot(normalize(vNormalView), halfVec), 0.0), 42.0);

        float darkBoost = mix(1.35, 0.88, uDevelop);
        vec3 sheenColor = vec3(0.95, 0.97, 1.0);
        float sheen = (sharpReflect * 0.085 + glareLine * 0.065 + spec * 0.12 + fresnel * 0.10) * darkBoost;

        color = mix(color, sheenColor, clamp(sheen, 0.0, mix(0.28, 0.20, uDevelop)));

        gl_FragColor = vec4(color, uOpacity);
        #include <colorspace_fragment>
      }
    `,
  });
}

interface BuiltCardRig {
  group: THREE.Group;
  spec: PolaroidSpec;
  frontCanvas: HTMLCanvasElement;
  frontTex: THREE.CanvasTexture;
  photoCanvas: HTMLCanvasElement;
  photoTex: THREE.CanvasTexture;
  emulsionMat: THREE.ShaderMaterial;
  fadeMaterials: THREE.Material[];
  hitMeshes: THREE.Object3D[];
}

function buildCardRig(
  spec: PolaroidSpec,
  paperGrain: THREE.CanvasTexture,
  monoFont: string,
  anisotropy: number,
): BuiltCardRig {
  const group = new THREE.Group();

  const bodyShape = roundedRectShape(spec.cardW, spec.cardH, 0.022);
  const bodyGeo = new THREE.ExtrudeGeometry(bodyShape, {
    depth: CARD_D,
    bevelEnabled: true,
    bevelThickness: 0.005,
    bevelSize: 0.005,
    bevelSegments: 2,
    curveSegments: 10,
  });
  bodyGeo.translate(0, 0, -CARD_D / 2);

  const edgeMat = new THREE.MeshPhysicalMaterial({
    color: 0xe7e3da,
    roughness: 0.72,
    metalness: 0,
    clearcoat: 0.08,
    transparent: true,
    opacity: 1,
  });
  const bodyMesh = new THREE.Mesh(bodyGeo, edgeMat);
  group.add(bodyMesh);

  const frontCanvas = document.createElement('canvas');
  frontCanvas.width = spec.frontCanvasW;
  frontCanvas.height = spec.frontCanvasH;
  const frontTex = new THREE.CanvasTexture(frontCanvas);
  frontTex.colorSpace = THREE.SRGBColorSpace;
  frontTex.anisotropy = anisotropy;

  const frontMat = new THREE.MeshPhysicalMaterial({
    map: frontTex,
    roughnessMap: paperGrain,
    roughness: 0.56,
    metalness: 0,
    clearcoat: 0.16,
    clearcoatRoughness: 0.42,
    envMapIntensity: 0.55,
    transparent: true,
    opacity: 1,
  });
  const frontFace = new THREE.Mesh(
    new THREE.PlaneGeometry(spec.cardW - 0.008, spec.cardH - 0.008),
    frontMat,
  );
  frontFace.position.z = CARD_D / 2 + 0.0055;
  group.add(frontFace);

  const backTex = createBackTexture(spec, monoFont);
  const backMat = new THREE.MeshStandardMaterial({
    map: backTex,
    roughness: 0.85,
    metalness: 0.02,
    transparent: true,
    opacity: 1,
  });
  const backFace = new THREE.Mesh(
    new THREE.PlaneGeometry(spec.cardW - 0.008, spec.cardH - 0.008),
    backMat,
  );
  backFace.position.z = -(CARD_D / 2 + 0.0055);
  backFace.rotation.y = Math.PI;
  group.add(backFace);

  const photoCanvas = document.createElement('canvas');
  photoCanvas.width = spec.photoCanvasW;
  photoCanvas.height = spec.photoCanvasH;
  const photoTex = new THREE.CanvasTexture(photoCanvas);
  photoTex.colorSpace = THREE.SRGBColorSpace;
  photoTex.anisotropy = anisotropy;

  const emulsionMat = createPolaroidEmulsionMaterial(photoTex);
  const emulsionMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(spec.photoW, spec.photoH),
    emulsionMat,
  );
  emulsionMesh.position.set(0, spec.photoCenterY, CARD_D / 2 + 0.008);
  group.add(emulsionMesh);

  const glossMat = new THREE.MeshPhysicalMaterial({
    color: 0x000000,
    roughness: 0.05,
    metalness: 0,
    clearcoat: 1.0,
    clearcoatRoughness: 0.05,
    ior: 1.52,
    reflectivity: 0.9,
    envMapIntensity: 0.85,
    transparent: true,
    opacity: 0.18,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const glossMesh = new THREE.Mesh(new THREE.PlaneGeometry(spec.photoW, spec.photoH), glossMat);
  glossMesh.position.set(0, spec.photoCenterY, CARD_D / 2 + 0.011);
  group.add(glossMesh);

  return {
    group,
    spec,
    frontCanvas,
    frontTex,
    photoCanvas,
    photoTex,
    emulsionMat,
    fadeMaterials: [edgeMat, frontMat, backMat, glossMat],
    hitMeshes: [bodyMesh, frontFace, emulsionMesh],
  };
}

export async function createPolaroidStage(
  host: HTMLElement,
  options: PolaroidOptions,
): Promise<PolaroidHandle> {
  const { frames, fonts, reducedMotion } = options;

  const probe = document.createElement('canvas');
  if (!probe.getContext('webgl2') && !probe.getContext('webgl')) {
    throw new Error('WebGL unavailable');
  }

  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: true,
    powerPreference: 'high-performance',
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.04;
  renderer.domElement.style.width = '100%';
  renderer.domElement.style.height = '100%';
  renderer.domElement.style.display = 'block';
  renderer.domElement.style.touchAction = 'none';
  host.append(renderer.domElement);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;
  scene.environmentIntensity = 0.65;
  pmrem.dispose();

  const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 60);
  camera.position.set(0, 0, 6.2);
  camera.lookAt(0, 0, 0);

  const keyLight = new THREE.DirectionalLight(0xfffbf4, 1.85);
  keyLight.position.set(-2.2, 2.8, 4.4);
  const rimLight = new THREE.DirectionalLight(0xd9eeff, 0.75);
  rimLight.position.set(3.0, 1.2, 2.6);
  const amb = new THREE.AmbientLight(0xffffff, 0.55);
  scene.add(keyLight, rimLight, amb);

  await Promise.all([
    document.fonts.load(`600 36px ${fonts.hand}`),
    document.fonts.load(`600 18px ${fonts.mono}`),
    document.fonts.load(`500 18px ${fonts.sans}`),
  ]).catch(() => undefined);

  const imageCache: (HTMLImageElement | null)[] = new Array(frames.length).fill(null);
  const loadFrameImg = async (idx: number) => {
    if (imageCache[idx]) return imageCache[idx];
    const img = await loadImage(frames[idx].src).catch(() => null);
    imageCache[idx] = img;
    return img;
  };
  await loadFrameImg(options.initialIndex);
  frames.forEach((_, idx) => {
    if (idx !== options.initialIndex) void loadFrameImg(idx);
  });

  // ── Root transform group holding both Polaroid format rigs (wide & square) ──
  const polaroidRoot = new THREE.Group();
  scene.add(polaroidRoot);

  const paperGrain = createPaperGrainTexture();
  const aniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const wideRig = buildCardRig(WIDE_SPEC, paperGrain, fonts.mono, aniso);
  const squareRig = buildCardRig(SQUARE_SPEC, paperGrain, fonts.mono, aniso);
  polaroidRoot.add(wideRig.group, squareRig.group);

  let activeRig: BuiltCardRig =
    frames[options.initialIndex].aspect === 'square' ? squareRig : wideRig;
  wideRig.group.visible = activeRig === wideRig;
  squareRig.group.visible = activeRig === squareRig;

  // ── Full-viewport responsive camera framing (leaves room for top & bottom bars) ──
  function resize() {
    const w = Math.max(1, host.clientWidth);
    const h = Math.max(1, host.clientHeight);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    const vfov = (camera.fov * Math.PI) / 180;
    const hfov = 2 * Math.atan(Math.tan(vfov / 2) * camera.aspect);
    // Reserve ~210px vertically for top/bottom chrome bars so Polaroid never collides with controls
    const usableHRatio = Math.max(0.52, (h - 210) / h);
    const maxCardH = Math.max(WIDE_SPEC.cardH, SQUARE_SPEC.cardH);
    const maxCardW = Math.max(WIDE_SPEC.cardW, SQUARE_SPEC.cardW);
    const distV = (maxCardH * 1.14) / (2 * Math.tan(vfov / 2) * usableHRatio);
    const distH = (maxCardW * 1.16) / (2 * Math.tan(hfov / 2));
    camera.position.z = Math.max(distV, distH);
    camera.updateProjectionMatrix();
  }

  /** Map a viewport pixel rect (from the 35mm roll) into Three.js world space at z = 0. */
  function rectToWorld(rect: PolaroidScreenRect | null, spec: PolaroidSpec) {
    const w = Math.max(1, host.clientWidth);
    const h = Math.max(1, host.clientHeight);
    const vfov = (camera.fov * Math.PI) / 180;
    const visH = 2 * camera.position.z * Math.tan(vfov / 2);
    const visW = visH * (w / h);

    if (!rect) {
      return { x: 0, y: -visH * 0.28, scale: 0.32 };
    }
    const nx = (rect.x / w) * 2 - 1;
    const ny = 1 - (rect.y / h) * 2;
    const x = nx * (visW / 2);
    const y = ny * (visH / 2);
    const worldFrameH = (rect.height / h) * visH;
    const scale = Math.max(0.16, Math.min(0.45, worldFrameH / spec.photoH));
    return { x, y, scale };
  }

  resize();

  function applyFrameAssets(index: number) {
    const f = frames[index];
    const nextRig = f.aspect === 'square' ? squareRig : wideRig;
    activeRig = nextRig;
    wideRig.group.visible = activeRig === wideRig;
    squareRig.group.visible = activeRig === squareRig;

    drawFrontCard(activeRig.frontCanvas, activeRig.spec, f, fonts);
    activeRig.frontTex.needsUpdate = true;

    const cached = imageCache[index];
    if (cached) {
      drawCroppedPhoto(activeRig.photoCanvas, cached, f.position);
      activeRig.photoTex.needsUpdate = true;
    } else {
      drawCroppedPhoto(activeRig.photoCanvas, null, f.position);
      activeRig.photoTex.needsUpdate = true;
      void loadFrameImg(index).then((img) => {
        if (disposed || !img) return;
        const targetRig = f.aspect === 'square' ? squareRig : wideRig;
        drawCroppedPhoto(targetRig.photoCanvas, img, f.position);
        targetRig.photoTex.needsUpdate = true;
      });
    }
  }

  applyFrameAssets(options.initialIndex);

  // ── Zoom-from-roll initial transform ──
  const initialOrigin = rectToWorld(options.originRect, activeRig.spec);

  let disposed = false;
  let raf = 0;
  let lastTime = performance.now();
  let phase: 'entering' | 'idle' | 'swiping-out' | 'exiting' = reducedMotion ? 'idle' : 'entering';

  let posX = reducedMotion ? 0 : initialOrigin.x;
  let posY = reducedMotion ? 0 : initialOrigin.y;
  let posZ = reducedMotion ? 0 : -0.7;
  let velX = 0;
  let velY = 0;
  let velZ = 0;

  let cardScale = reducedMotion ? 1 : initialOrigin.scale;
  let velScale = 0;
  let cardOpacity = 1;

  let rotX = reducedMotion ? 0 : 0.24;
  let rotY = reducedMotion ? 0 : -0.32;
  let rotZ = reducedMotion ? -0.012 : -0.08;
  let vRotX = 0;
  let vRotY = 0;
  let vRotZ = 0;

  let targetX = 0;
  let targetY = 0;
  let targetZ = 0;
  let targetScale = 1;
  let hoverTiltX = 0;
  let hoverTiltY = 0;
  const restTiltZ = -0.012;

  let develop = reducedMotion ? 1 : 0;
  let developingReported = !reducedMotion;
  activeRig.emulsionMat.uniforms.uDevelop.value = develop;
  options.onDevelopChange(developingReported);

  let dragging = false;
  let dragStartX = 0;
  let dragStartY = 0;
  let dragMoved = false;
  let lastDragX = 0;
  let dragVelX = 0;
  let pendingSwap: { index: number; enterFrom: -1 | 1 } | null = null;
  let exitResolver: (() => void) | null = null;
  let exitStartMs = 0;

  const raycaster = new THREE.Raycaster();
  const pointerNdc = new THREE.Vector2();

  function hitsPolaroid(clientX: number, clientY: number): boolean {
    const rect = renderer.domElement.getBoundingClientRect();
    pointerNdc.set(
      ((clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1,
      -((clientY - rect.top) / Math.max(1, rect.height)) * 2 + 1,
    );
    raycaster.setFromCamera(pointerNdc, camera);
    return raycaster.intersectObjects(activeRig.hitMeshes, false).length > 0;
  }

  function setRigOpacity(opacity: number) {
    const o = Math.max(0, Math.min(1, opacity));
    for (const rig of [wideRig, squareRig]) {
      rig.emulsionMat.uniforms.uOpacity.value = o;
      rig.fadeMaterials[0].opacity = o;
      rig.fadeMaterials[1].opacity = o;
      rig.fadeMaterials[2].opacity = o;
      rig.fadeMaterials[3].opacity = o * 0.18;
    }
  }

  function startDevelop() {
    if (reducedMotion) {
      develop = 1;
      wideRig.emulsionMat.uniforms.uDevelop.value = 1;
      squareRig.emulsionMat.uniforms.uDevelop.value = 1;
      if (developingReported) {
        developingReported = false;
        options.onDevelopChange(false);
      }
      return;
    }
    develop = 0;
    wideRig.emulsionMat.uniforms.uDevelop.value = 0;
    squareRig.emulsionMat.uniforms.uDevelop.value = 0;
    if (!developingReported) {
      developingReported = true;
      options.onDevelopChange(true);
    }
  }

  function swapWithDirection(index: number, direction: -1 | 0 | 1) {
    if (reducedMotion || direction === 0) {
      applyFrameAssets(index);
      startDevelop();
      return;
    }
    phase = 'swiping-out';
    pendingSwap = { index, enterFrom: direction };
    const visW =
      2 * camera.position.z * Math.tan(((camera.fov * Math.PI) / 180) / 2) * camera.aspect;
    targetX = -direction * (visW * 0.68 + 1.4);
    targetY = -0.15;
    targetZ = -0.45;
    targetScale = 0.92;
    velX = -direction * 9.5;
    vRotZ = direction * 2.2;
    vRotY = -direction * 3.2;
  }

  const worldPerPx = () =>
    (2 * camera.position.z * Math.tan((camera.fov * Math.PI) / 360)) /
    Math.max(1, host.clientHeight);

  let downOnCard = false;

  function onPointerDown(e: PointerEvent) {
    if (e.button !== 0 || phase === 'exiting' || phase === 'swiping-out') return;
    downOnCard = hitsPolaroid(e.clientX, e.clientY);
    dragStartX = e.clientX;
    dragStartY = e.clientY;
    lastDragX = e.clientX;
    dragVelX = 0;
    dragMoved = false;
    if (!downOnCard) return;
    dragging = true;
    renderer.domElement.setPointerCapture(e.pointerId);
    renderer.domElement.style.cursor = 'grabbing';
  }

  function onPointerMove(e: PointerEvent) {
    const rect = renderer.domElement.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
    const ny = ((e.clientY - rect.top) / Math.max(1, rect.height)) * 2 - 1;

    if (!dragging) {
      if (e.pointerType === 'mouse') {
        const over = hitsPolaroid(e.clientX, e.clientY);
        renderer.domElement.style.cursor = over ? 'grab' : 'default';
        if (!reducedMotion) {
          hoverTiltY = Math.max(-1, Math.min(1, nx)) * 0.24;
          hoverTiltX = Math.max(-1, Math.min(1, ny)) * 0.17;
        }
      }
      return;
    }

    const dxPx = e.clientX - dragStartX;
    const dyPx = e.clientY - dragStartY;
    if (Math.abs(dxPx) > 8 || Math.abs(dyPx) > 8) dragMoved = true;

    const stepX = e.clientX - lastDragX;
    lastDragX = e.clientX;
    dragVelX = dragVelX * 0.6 + stepX * 0.4;

    const wpp = worldPerPx();
    posX = dxPx * wpp * 1.1;
    posY = -dyPx * wpp * 0.25;
    rotZ = -posX * 0.12;
    rotY = posX * 0.28;
    rotX = dyPx * wpp * 0.20;
  }

  function onPointerUp(e: PointerEvent) {
    if (!downOnCard) {
      const dxPx = e.clientX - dragStartX;
      const dyPx = e.clientY - dragStartY;
      if (Math.hypot(dxPx, dyPx) < 10 && !hitsPolaroid(e.clientX, e.clientY)) {
        options.onBackdropClick();
      }
      return;
    }
    downOnCard = false;
    if (!dragging) return;
    dragging = false;
    renderer.domElement.style.cursor = 'grab';
    if (renderer.domElement.hasPointerCapture(e.pointerId)) {
      renderer.domElement.releasePointerCapture(e.pointerId);
    }

    const dxPx = e.clientX - dragStartX;
    if (dragMoved && (Math.abs(dxPx) > 72 || Math.abs(dragVelX) > 14)) {
      const delta: -1 | 1 = dxPx < 0 || dragVelX < -14 ? 1 : -1;
      options.onSwipe(delta);
    }
  }

  function onPointerLeave() {
    if (!dragging) {
      hoverTiltX = 0;
      hoverTiltY = 0;
    }
  }

  renderer.domElement.addEventListener('pointerdown', onPointerDown);
  renderer.domElement.addEventListener('pointermove', onPointerMove);
  renderer.domElement.addEventListener('pointerup', onPointerUp);
  renderer.domElement.addEventListener('pointercancel', onPointerUp);
  renderer.domElement.addEventListener('pointerleave', onPointerLeave);

  const ro = new ResizeObserver(() => {
    if (!disposed) resize();
  });
  ro.observe(host);

  function tick(now: number) {
    if (disposed) return;
    raf = requestAnimationFrame(tick);
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;

    if (develop < 1 && phase !== 'exiting') {
      develop = Math.min(1, develop + dt / DEVELOP_SEC);
      activeRig.emulsionMat.uniforms.uDevelop.value = develop;
      if (develop >= 1 && developingReported) {
        developingReported = false;
        options.onDevelopChange(false);
      }
    }

    if (!dragging) {
      const isFast = phase === 'swiping-out' || phase === 'exiting';
      const stiffness = phase === 'exiting' ? 190 : isFast ? 145 : 135;
      const damping = phase === 'exiting' ? 22 : isFast ? 18 : 16.5;

      const tRotX = phase === 'exiting' ? 0.22 : hoverTiltX;
      const tRotY =
        phase === 'exiting'
          ? -0.28
          : phase === 'swiping-out' && pendingSwap
            ? -pendingSwap.enterFrom * 0.42
            : hoverTiltY;
      const tRotZ =
        phase === 'exiting'
          ? -0.06
          : phase === 'swiping-out' && pendingSwap
            ? pendingSwap.enterFrom * 0.24
            : restTiltZ - hoverTiltY * 0.06;

      velX += (stiffness * (targetX - posX) - damping * velX) * dt;
      velY += (stiffness * (targetY - posY) - damping * velY) * dt;
      velZ += (stiffness * (targetZ - posZ) - damping * velZ) * dt;
      posX += velX * dt;
      posY += velY * dt;
      posZ += velZ * dt;

      velScale += (stiffness * (targetScale - cardScale) - damping * velScale) * dt;
      cardScale = Math.max(0.08, cardScale + velScale * dt);

      vRotX += (stiffness * (tRotX - rotX) - damping * vRotX) * dt;
      vRotY += (stiffness * (tRotY - rotY) - damping * vRotY) * dt;
      vRotZ += (stiffness * (tRotZ - rotZ) - damping * vRotZ) * dt;
      rotX += vRotX * dt;
      rotY += vRotY * dt;
      rotZ += vRotZ * dt;

      if (phase === 'swiping-out' && pendingSwap) {
        const visW =
          2 * camera.position.z * Math.tan(((camera.fov * Math.PI) / 180) / 2) * camera.aspect;
        if (Math.abs(posX) > visW * 0.52 + 0.8) {
          const { index, enterFrom } = pendingSwap;
          pendingSwap = null;
          applyFrameAssets(index);
          startDevelop();
          phase = 'entering';
          posX = enterFrom * (visW * 0.58 + 1.1);
          posY = -0.18;
          posZ = -0.35;
          cardScale = 0.92;
          velX = -enterFrom * 3.0;
          velY = 0.5;
          velZ = 0;
          velScale = 0;
          rotY = enterFrom * 0.38;
          rotZ = -enterFrom * 0.14;
          rotX = 0.12;
          targetX = 0;
          targetY = 0;
          targetZ = 0;
          targetScale = 1;
        }
      }

      if (
        phase === 'entering' &&
        Math.abs(posX) < 0.025 &&
        Math.abs(posY) < 0.025 &&
        Math.abs(1 - cardScale) < 0.015
      ) {
        phase = 'idle';
      }

      if (phase === 'exiting') {
        const elapsed = now - exitStartMs;
        cardOpacity = Math.max(0, 1 - Math.max(0, (elapsed - 120) / 150));
        setRigOpacity(cardOpacity);
        if (elapsed >= 270) {
          const done = exitResolver;
          exitResolver = null;
          done?.();
        }
      }
    }

    const floatY =
      reducedMotion || dragging || phase !== 'idle' ? 0 : Math.sin(now * 0.0014) * 0.016;
    const floatRotY =
      reducedMotion || dragging || phase !== 'idle' ? 0 : Math.sin(now * 0.00095) * 0.025;

    polaroidRoot.position.set(posX, posY + floatY, posZ);
    polaroidRoot.scale.setScalar(cardScale);
    polaroidRoot.rotation.set(rotX, rotY + floatRotY, rotZ);

    activeRig.emulsionMat.uniforms.uTilt.value.set(rotY + floatRotY, rotX);
    keyLight.position.set(-2.0 + (rotY + floatRotY) * 2.4, 2.7 - rotX * 2.0, 4.4);

    renderer.render(scene, camera);
  }

  raf = requestAnimationFrame(tick);

  return {
    showFrame(index, direction) {
      if (disposed || phase === 'exiting') return;
      swapWithDirection(index, direction);
    },
    replayDevelop() {
      if (disposed || phase === 'exiting') return;
      startDevelop();
      if (!reducedMotion) {
        vRotZ += 1.4;
        vRotY += 0.9;
      }
    },
    animateOut(targetRect) {
      if (disposed || reducedMotion) return Promise.resolve();
      phase = 'exiting';
      dragging = false;
      exitStartMs = performance.now();
      const dest = rectToWorld(targetRect, activeRig.spec);
      targetX = dest.x;
      targetY = dest.y;
      targetZ = -0.7;
      targetScale = dest.scale;
      return new Promise<void>((resolve) => {
        exitResolver = resolve;
        window.setTimeout(() => {
          if (exitResolver) {
            const done = exitResolver;
            exitResolver = null;
            done();
          }
        }, 300);
      });
    },
    dispose() {
      disposed = true;
      cancelAnimationFrame(raf);
      ro.disconnect();
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('pointercancel', onPointerUp);
      renderer.domElement.removeEventListener('pointerleave', onPointerLeave);
      scene.traverse((obj) => {
        const mesh = obj as THREE.Mesh;
        mesh.geometry?.dispose();
        const mats = Array.isArray(mesh.material)
          ? mesh.material
          : mesh.material
            ? [mesh.material]
            : [];
        for (const mat of mats) mat.dispose();
      });
      paperGrain.dispose();
      wideRig.frontTex.dispose();
      wideRig.photoTex.dispose();
      squareRig.frontTex.dispose();
      squareRig.photoTex.dispose();
      envTex.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      renderer.domElement.remove();
    },
  };
}
