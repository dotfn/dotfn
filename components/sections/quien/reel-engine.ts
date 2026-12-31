/**
 * The 35mm roll for "Quién hace el trabajo", in three.js (loaded on demand by FilmReel).
 *
 * A canister on the left; the strip leaves its felt lip and flows right, and 1A sits next
 * to the canister, so the open roll reads 1A → 4A (the tip, first out, carries 4A). How much film is out (`out`, world units) is a spring: scroll, hover,
 * focus and the pin pull it out, dragging pulls or rewinds it (with inertia, snapping to
 * frames), clicking the canister rewinds. The strip keeps the roll's curl near the lip
 * and its tip curls toward the viewer. One CanvasTexture holds the base, the punched
 * perforations, the edge print (1A–4A), the four photos, the grease-pencil notes and the
 * selection mark. Frames render only while something moves.
 */
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

export interface ReelNote {
  label: string;
  labelX: number;
  labelY: number;
  path?: string;
  circle?: { cx: number; cy: number; rx: number; ry: number };
}

export interface ReelFrameData {
  id: string;
  frame: string;
  caption: string;
  src: string;
  position: string;
  credit?: string;
  note: ReelNote;
}

export interface ReelTheme {
  film: string;
  perf: string;
  print: string;
  marker: string;
  /** Canister label: dotfn green and its ink (fixed in both themes, like the film). */
  label: string;
  labelInk: string;
  /** Font families (CSS) for the notes and the edge print. */
  hand: string;
  mono: string;
}

export type ReelLayout = 'wide' | 'narrow';

export interface ReelOptions {
  frames: ReelFrameData[];
  theme: ReelTheme;
  layout: ReelLayout;
  onSelect: (index: number) => void;
  onCanister: () => void;
  onStop?: (index: number) => void;
}

export interface ReelScreenRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface Reel {
  /** Hover, focus or pin: pull everything out (wide) / open (narrow). */
  setOpen: (open: boolean) => void;
  /** 0..1 progress of the band through the viewport (wide only). */
  setScroll: (progress: number) => void;
  setHighlight: (index: number | null) => void;
  /** Bring a frame into view (buttons, "Bici por la costa"). */
  goTo: (index: number) => void;
  /** Advance one frame (narrow) or rewind when at the end. */
  advance: () => void;
  /** Project a frame's 3D center and size on the curved strip into viewport pixels. */
  getFrameScreenRect: (index: number) => ReelScreenRect | null;
  setActive: (active: boolean) => void;
  resize: (width: number, height: number, layout: ReelLayout) => void;
  dispose: () => void;
}

// ── World (film width = 1) ──
const PHOTO_H = 0.64;
const PHOTO_W = PHOTO_H * 0.8;
const GAP = 0.07;
const PITCH = PHOTO_W + GAP;
const LEADER = 0.46;
const TAIL = 0.14;
const INSIDE = 0.5; // film that never leaves the canister
const R = 0.3; // canister radius
const CAN_H = 1.22;
const EXIT = (52 * Math.PI) / 180; // slot angle, front-left of the canister
const PXU = 512; // texture pixels per world unit
const SEGMENTS = 220;
const FRAMES = 4;
const L_TOTAL = LEADER + FRAMES * PITCH + TAIL + INSIDE;

/** Film out with frame k (0 = 1A) next to the canister; all four are out at k = 0. */
const L_MAX = LEADER + FRAMES * PITCH + 0.03;
const stop = (k: number) => L_MAX - k * PITCH;
const L_MIN = stop(FRAMES - 1);

function cssToColor(css: string): THREE.Color {
  const c = document.createElement('canvas');
  c.width = c.height = 1;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = css;
  ctx.fillRect(0, 0, 1, 1);
  const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data;
  return new THREE.Color().setRGB(r / 255, g / 255, b / 255, THREE.SRGBColorSpace);
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

/** Ellipse drawn in one stroke that overshoots its start, like a hand-drawn circle. */
function wobblyEllipse({ cx, cy, rx, ry }: { cx: number; cy: number; rx: number; ry: number }) {
  return `M${cx - rx * 0.9} ${cy - ry * 0.55} C${cx - rx * 0.6} ${cy - ry * 1.15}, ${cx + rx * 0.9} ${cy - ry * 1.1}, ${cx + rx} ${cy - ry * 0.1} C${cx + rx * 1.05} ${cy + ry * 0.9}, ${cx - rx * 0.5} ${cy + ry * 1.2}, ${cx - rx} ${cy + ry * 0.2} C${cx - rx * 1.1} ${cy - ry * 0.4}, ${cx - rx * 0.4} ${cy - ry * 1.05}, ${cx + rx * 0.25} ${cy - ry * 1.1}`;
}
const SELECTION_PATH = 'M4 3 C30 1.5, 70 2.5, 97 4 C98.5 30, 97 70, 97.5 96.5 C70 98.5, 30 97.5, 3 96 C1.5 70, 3 30, 2.5 6 L9 2';

/** An SVG path in a 0..100 box, placed on a rect with a uniform stroke width. */
function boxPath(d: string, x: number, y: number, w: number, h: number) {
  const out = new Path2D();
  out.addPath(new Path2D(d), new DOMMatrix().translate(x, y).scale(w / 100, h / 100));
  return out;
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

// ── Film texture ──
function drawFilm(
  canvas: HTMLCanvasElement,
  frames: ReelFrameData[],
  images: (HTMLImageElement | null)[],
  theme: ReelTheme,
  highlight: number | null,
) {
  const W = canvas.width;
  const H = canvas.height;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, W, H);
  const u = (m: number) => m * PXU;
  const rebate = ((1 - PHOTO_H) / 2) * H;

  // Base: translucent dark celluloid; the leader is cut to the classic tongue. The tip is
  // the canvas's right end (the film flows right), so shapes are drawn mirrored.
  ctx.save();
  ctx.setTransform(-1, 0, 0, 1, W, 0);
  ctx.globalAlpha = 0.95;
  ctx.fillStyle = theme.film;
  ctx.beginPath();
  const tongue = u(LEADER * 0.72);
  ctx.moveTo(u(0.03), 0);
  ctx.lineTo(tongue, 0);
  ctx.lineTo(tongue, H * 0.5);
  ctx.bezierCurveTo(tongue + u(0.06), H * 0.5, u(LEADER) - u(0.05), H, u(LEADER), H);
  ctx.lineTo(W, H);
  ctx.lineTo(W, 0);
  ctx.lineTo(tongue, 0);
  ctx.moveTo(u(0.03), 0);
  ctx.lineTo(tongue, 0);
  ctx.lineTo(tongue, H * 0.5);
  ctx.lineTo(u(0.03), H * 0.5);
  ctx.quadraticCurveTo(0, H * 0.5, 0, H * 0.47);
  ctx.lineTo(0, u(0.03));
  ctx.quadraticCurveTo(0, 0, u(0.03), 0);
  ctx.fill();
  ctx.restore();

  // Perforations: 8 per frame pitch, punched through (alpha 0), top and bottom.
  ctx.save();
  ctx.setTransform(-1, 0, 0, 1, W, 0);
  ctx.globalCompositeOperation = 'destination-out';
  const perfPitch = PITCH / 8;
  const hw = perfPitch * 0.56;
  const hh = rebate * 0.34;
  for (let m = perfPitch * 0.5; m < L_TOTAL; m += perfPitch) {
    const x = u(m) - u(hw) / 2;
    if (u(m) < tongue + u(0.02)) {
      roundRect(ctx, x, rebate * 0.22, u(hw), hh, 6);
      ctx.fill();
      continue;
    }
    roundRect(ctx, x, rebate * 0.22, u(hw), hh, 6);
    ctx.fill();
    roundRect(ctx, x, H - rebate * 0.22 - hh, u(hw), hh, 6);
    ctx.fill();
  }
  ctx.restore();

  const monoPx = Math.round(rebate * 0.26);
  // Frame k = 0 (1A) is the last one from the tip, next to the canister.
  const photoX = (k: number) => W - u(LEADER + (FRAMES - 1 - k) * PITCH + GAP / 2) - u(PHOTO_W);
  frames.forEach((frame, k) => {
    const px = photoX(k);
    const py = rebate;
    const pw = u(PHOTO_W);
    const ph = PHOTO_H * H;
    const img = images[k];

    // Photo, cover-cropped at the frame's object-position.
    ctx.save();
    roundRect(ctx, px, py, pw, ph, 4);
    ctx.clip();
    ctx.fillStyle = '#1b1a18';
    ctx.fillRect(px, py, pw, ph);
    if (img) {
      const [ox, oy] = frame.position.split(' ').map((v) => parseFloat(v) / 100);
      const scale = Math.max(pw / img.naturalWidth, ph / img.naturalHeight);
      const dw = img.naturalWidth * scale;
      const dh = img.naturalHeight * scale;
      ctx.drawImage(img, px + (pw - dw) * (ox || 0.5), py + (ph - dh) * (oy || 0.5), dw, dh);
    }

    // Grease-pencil note: words, arrows and circles, with a dark halo (like .marker-note).
    ctx.strokeStyle = theme.marker;
    ctx.fillStyle = theme.marker;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = Math.max(4, pw * 0.018);
    ctx.shadowColor = theme.film;
    ctx.shadowBlur = 6;
    if (frame.note.path) ctx.stroke(boxPath(frame.note.path, px, py, pw, ph));
    if (frame.note.circle) {
      const c = frame.note.circle;
      ctx.save();
      ctx.translate(px + (c.cx / 100) * pw, py + (c.cy / 100) * ph);
      ctx.rotate((-8 * Math.PI) / 180);
      ctx.translate(-(px + (c.cx / 100) * pw), -(py + (c.cy / 100) * ph));
      ctx.stroke(boxPath(wobblyEllipse(c), px, py, pw, ph));
      ctx.restore();
    }
    ctx.save();
    ctx.translate(px + (frame.note.labelX / 100) * pw, py + (frame.note.labelY / 100) * ph);
    ctx.rotate((-4 * Math.PI) / 180);
    ctx.font = `600 ${Math.round(pw * 0.15)}px ${theme.hand}`;
    ctx.textBaseline = 'top';
    ctx.fillText(frame.note.label, 0, 0);
    ctx.restore();
    ctx.shadowBlur = 0;

    if (frame.credit) {
      ctx.font = `500 ${Math.round(pw * 0.065)}px ${theme.mono}`;
      const tw = ctx.measureText(frame.credit).width;
      const pad = pw * 0.025;
      const bh = pw * 0.065 + pad * 2;
      ctx.globalAlpha = 0.9;
      ctx.fillStyle = theme.film;
      roundRect(ctx, px + pw - tw - pad * 3, py + ph - bh - pad, tw + pad * 2, bh, 4);
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.fillStyle = theme.print;
      ctx.textBaseline = 'middle';
      ctx.fillText(frame.credit, px + pw - tw - pad * 2, py + ph - pad - bh / 2);
    }
    ctx.restore();

    if (highlight === k) {
      ctx.save();
      ctx.strokeStyle = theme.marker;
      ctx.lineWidth = Math.max(5, pw * 0.024);
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.shadowColor = theme.film;
      ctx.shadowBlur = 4;
      ctx.stroke(boxPath(SELECTION_PATH, px - pw * 0.03, py - ph * 0.03, pw * 1.06, ph * 1.06));
      ctx.restore();
    }

    // Edge print in the bottom rebate: frame code and caption, like the lab prints it.
    ctx.fillStyle = theme.print;
    ctx.font = `500 ${monoPx}px ${theme.mono}`;
    ctx.textBaseline = 'middle';
    const ey = H - rebate * 0.22 - rebate * 0.34 - (rebate * 0.44) / 2;
    ctx.fillText(frame.frame, px, py + ph + (ey - (py + ph)) / 2 + rebate * 0.06);
    const cw = ctx.measureText(frame.caption).width;
    ctx.fillText(frame.caption, px + pw - cw, py + ph + (ey - (py + ph)) / 2 + rebate * 0.06);
  });

  // Top rebate: brand edge marking, repeated as on real stock.
  ctx.fillStyle = theme.print;
  ctx.globalAlpha = 0.75;
  ctx.font = `500 ${Math.round(monoPx * 0.85)}px ${theme.mono}`;
  ctx.textBaseline = 'middle';
  for (let k = 0; k < FRAMES; k++) {
    ctx.fillText(`dotfn 35  ▸${k + 1}`, photoX(k), rebate * 0.22 + rebate * 0.34 + rebate * 0.27);
  }
  ctx.globalAlpha = 1;
}

function drawLabel(canvas: HTMLCanvasElement, theme: ReelTheme) {
  const ctx = canvas.getContext('2d')!;
  const W = canvas.width;
  const H = canvas.height;
  // The whole body wears the label (as on a real canister), dotfn green.
  ctx.fillStyle = theme.label;
  ctx.fillRect(0, 0, W, H);
  // Thin dark rims where the body meets the caps.
  ctx.fillStyle = theme.film;
  ctx.fillRect(0, 0, W, H * 0.035);
  ctx.fillRect(0, H * 0.965, W, H * 0.035);
  // Front panel, centred on u = 0.5 (turned to the viewer) and kept inside ±50°, so
  // nothing wraps out of sight: mark, format and frame codes.
  const x0 = W * 0.42;
  ctx.fillStyle = theme.labelInk;
  ctx.textBaseline = 'middle';
  const em = Math.round(H * 0.13);
  ctx.beginPath();
  ctx.arc(x0 + em * 0.267, H * 0.3, em * 0.267, 0, Math.PI * 2);
  ctx.fill();
  ctx.font = `600 ${em}px ${theme.mono}`;
  ctx.fillText('fn', x0 + em * 0.8, H * 0.3);
  ctx.font = `600 ${Math.round(H * 0.075)}px ${theme.mono}`;
  ctx.fillText('35 mm', x0, H * 0.5);
  ctx.font = `500 ${Math.round(H * 0.05)}px ${theme.mono}`;
  ctx.fillText('1A–4A', x0, H * 0.64);
  ctx.fillText('4 EXP', x0, H * 0.74);
  // Left flank: the frame code stamped large, rotated, like the film speed on real stock.
  ctx.save();
  ctx.translate(W * 0.33, H * 0.5);
  ctx.rotate(-Math.PI / 2);
  ctx.font = `700 ${Math.round(H * 0.11)}px ${theme.mono}`;
  ctx.textAlign = 'center';
  ctx.fillText('1A', 0, 0);
  ctx.restore();
}

/** Rounded cap profile (lathe): soft, slightly stylized like the reference icons. */
function capGeometry(radius: number, height: number) {
  const r = radius;
  const h = height;
  const bevel = h * 0.45;
  const pts: THREE.Vector2[] = [new THREE.Vector2(0, h / 2)];
  for (let i = 0; i <= 8; i++) {
    const a = (i / 8) * (Math.PI / 2);
    pts.push(new THREE.Vector2(r - bevel + Math.sin(a) * bevel, h / 2 - bevel + Math.cos(a) * bevel));
  }
  for (let i = 0; i <= 8; i++) {
    const a = (i / 8) * (Math.PI / 2);
    pts.push(new THREE.Vector2(r - bevel + Math.cos(a) * bevel, -h / 2 + bevel - Math.sin(a) * bevel));
  }
  pts.push(new THREE.Vector2(0, -h / 2));
  return new THREE.LatheGeometry(pts, 64);
}

// ── Centerline: the roll's curl near the lip, flat in the middle, tip curling up ──
function centerline(out: number, n: number) {
  const ex = -R * Math.sin(EXIT);
  const ez = R * Math.cos(EXIT);
  const pts: { x: number; z: number; tx: number; tz: number; m: number }[] = [];
  let x = ex;
  let z = ez;
  const ds = out / n;
  for (let i = 0; i <= n; i++) {
    const d = i * ds;
    const tip = Math.max(0, d - (out - 0.34)) / 0.34;
    const theta = Math.PI + 0.62 * Math.exp(-d / 0.3) - 0.75 * tip * tip;
    const tx = Math.cos(theta);
    const tz = Math.sin(theta);
    // Mirrored: the film leaves the front-right of the canister and flows right.
    pts.push({ x: -x, z, tx: -tx, tz, m: out - d });
    x += tx * ds;
    z += tz * ds;
  }
  return pts;
}

/**
 * Ends the current task so the browser can paint a frame (and keep scrolling smoothly)
 * between the expensive setup steps instead of blocking for one long task.
 */
function yieldToMain(): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, 0));
}

export async function createReel(host: HTMLElement, options: ReelOptions): Promise<Reel> {
  const { frames, theme } = options;
  let layout = options.layout;

  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.VSMShadowMap;
  const canvas = renderer.domElement;
  canvas.setAttribute('aria-hidden', 'true');
  canvas.style.display = 'block';
  canvas.style.touchAction = 'pan-y';
  canvas.style.cursor = 'grab';

  await yieldToMain();
  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;
  scene.environmentIntensity = 0.55;
  await yieldToMain();

  const camera = new THREE.PerspectiveCamera(22, 1, 0.1, 100);

  // Lights: a soft key from the top right (casts the shadow on the grid) and a fill.
  scene.add(new THREE.HemisphereLight(0xffffff, 0x8a8178, 0.9));
  const key = new THREE.DirectionalLight(0xffffff, 1.6);
  // Mostly frontal and from above: a soft, short shadow on the grid, never a block.
  key.position.set(-0.9, 1.9, 4.2);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.camera.left = -2;
  key.shadow.camera.right = 3.5;
  key.shadow.camera.top = 1.6;
  key.shadow.camera.bottom = -1.6;
  key.shadow.camera.near = 0.5;
  key.shadow.camera.far = 10;
  key.shadow.radius = 14;
  key.shadow.blurSamples = 16;
  key.shadow.bias = -0.0008;
  scene.add(key);

  // ── Film strip ──
  const filmCanvas = document.createElement('canvas');
  filmCanvas.width = Math.round(L_TOTAL * PXU);
  filmCanvas.height = PXU;
  const images = await Promise.all(frames.map((f) => loadImage(f.src).catch(() => null)));
  await Promise.all([
    document.fonts.load(`600 40px ${theme.hand}`),
    document.fonts.load(`500 20px ${theme.mono}`),
    document.fonts.load(`600 20px ${theme.mono}`),
  ]).catch(() => undefined);
  let highlight: number | null = null;
  drawFilm(filmCanvas, frames, images, theme, highlight);
  const filmTex = new THREE.CanvasTexture(filmCanvas);
  filmTex.colorSpace = THREE.SRGBColorSpace;
  filmTex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());

  const vertexCount = (SEGMENTS + 1) * 2;
  const geo = new THREE.BufferGeometry();
  const pos = new Float32Array(vertexCount * 3);
  const nor = new Float32Array(vertexCount * 3);
  const uv = new Float32Array(vertexCount * 2);
  const index: number[] = [];
  for (let i = 0; i < SEGMENTS; i++) {
    const a = i * 2;
    index.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
  }
  geo.setIndex(index);
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));

  const filmMat = new THREE.MeshPhysicalMaterial({
    map: filmTex,
    transparent: true,
    alphaTest: 0.04,
    side: THREE.DoubleSide,
    roughness: 0.38,
    metalness: 0,
    clearcoat: 0.6,
    clearcoatRoughness: 0.22,
    emissive: 0xffffff,
    emissiveMap: filmTex,
    emissiveIntensity: 0.28,
  });
  const film = new THREE.Mesh(geo, filmMat);
  film.castShadow = true;
  film.customDepthMaterial = new THREE.MeshDepthMaterial({
    depthPacking: THREE.RGBADepthPacking,
    map: filmTex,
    alphaTest: 0.5,
  });
  scene.add(film);

  function shapeFilm(out: number) {
    const pts = centerline(Math.max(0.02, out), SEGMENTS);
    for (let i = 0; i <= SEGMENTS; i++) {
      const p = pts[i];
      // normal toward the viewer side: for a film heading +x it is +z
      const nx = -p.tz;
      const nz = p.tx;
      for (let r = 0; r < 2; r++) {
        const v = i * 2 + r;
        pos[v * 3] = p.x;
        pos[v * 3 + 1] = r === 0 ? 0.5 : -0.5;
        pos[v * 3 + 2] = p.z;
        nor[v * 3] = nx;
        nor[v * 3 + 1] = 0;
        nor[v * 3 + 2] = nz;
        uv[v * 2] = 1 - p.m / L_TOTAL;
        uv[v * 2 + 1] = r === 0 ? 1 : 0;
      }
    }
    geo.attributes.position.needsUpdate = true;
    geo.attributes.normal.needsUpdate = true;
    geo.attributes.uv.needsUpdate = true;
    geo.computeBoundingSphere();
  }

  // ── Canister ──
  const canister = new THREE.Group();
  const labelCanvas = document.createElement('canvas');
  labelCanvas.width = 1024;
  labelCanvas.height = Math.round(1024 * (CAN_H / (2 * Math.PI * R)));
  drawLabel(labelCanvas, theme);
  const labelTex = new THREE.CanvasTexture(labelCanvas);
  labelTex.colorSpace = THREE.SRGBColorSpace;
  const body = new THREE.Mesh(
    new THREE.CylinderGeometry(R, R, CAN_H, 64, 1, true),
    new THREE.MeshPhysicalMaterial({ map: labelTex, roughness: 0.5, metalness: 0, clearcoat: 0.35, clearcoatRoughness: 0.4 }),
  );
  // CylinderGeometry puts u = 0.5 at the back: turn the front panel to the viewer,
  // a little to the left of the slot.
  body.rotation.y = Math.PI - 0.12;
  body.castShadow = true;
  canister.add(body);
  // Soft black plastic caps with rounded edges (the reference's clean icon look).
  const capMat = new THREE.MeshPhysicalMaterial({ color: cssToColor(theme.film), roughness: 0.55, metalness: 0, clearcoat: 0.3 });
  const capGeo = capGeometry(R * 1.07, 0.1);
  for (const y of [CAN_H / 2 + 0.04, -CAN_H / 2 - 0.04]) {
    const cap = new THREE.Mesh(capGeo, capMat);
    cap.position.y = y;
    cap.castShadow = true;
    canister.add(cap);
  }
  const spoolMat = new THREE.MeshStandardMaterial({ color: cssToColor(theme.film), roughness: 0.6, metalness: 0.1 });
  const knob = new THREE.Mesh(new THREE.CylinderGeometry(R * 0.3, R * 0.3, 0.14, 32), spoolMat);
  knob.position.y = CAN_H / 2 + 0.15;
  knob.castShadow = true;
  canister.add(knob);
  const knobRidge = new THREE.Mesh(new THREE.CylinderGeometry(R * 0.36, R * 0.36, 0.03, 32), spoolMat);
  knobRidge.position.y = CAN_H / 2 + 0.2;
  canister.add(knobRidge);
  // Felt light trap where the film leaves.
  const lip = new THREE.Mesh(
    new THREE.BoxGeometry(0.035, CAN_H * 0.96, 0.09),
    new THREE.MeshStandardMaterial({ color: 0x141210, roughness: 1 }),
  );
  lip.position.set(R * Math.sin(EXIT) * 1.02, 0, R * Math.cos(EXIT) * 1.02);
  lip.rotation.y = -EXIT;
  canister.add(lip);
  scene.add(canister);

  // ── Shadow catcher: only the shadow shows, on the drafting grid behind ──
  const shadowPlane = new THREE.Mesh(new THREE.PlaneGeometry(12, 6), new THREE.ShadowMaterial({ opacity: 0.11 }));
  shadowPlane.position.z = -0.45;
  shadowPlane.receiveShadow = true;
  scene.add(shadowPlane);

  // ── Camera fit ──
  let width = 1;
  let height = 1;
  function fit() {
    camera.aspect = width / height;
    const vfov = (camera.fov * Math.PI) / 180;
    const hfov = 2 * Math.atan(Math.tan(vfov / 2) * camera.aspect);
    // Both layouts frame the canister plus the whole strip at full length, centered, so
    // on a phone nothing is cut at the edge (the old narrow framing showed the canister and
    // a frame and a half and let the rest run off screen, which read as off-center).
    const full = centerline(L_MAX, 60);
    const tipX = Math.max(...full.map((p) => p.x));
    const left = -R * 1.15;
    const right = tipX + 0.06;
    const top = CAN_H / 2 + 0.26;
    const bottom = -CAN_H / 2 - 0.22;
    const cx = (left + right) / 2;
    const cy = (top + bottom) / 2;
    const dist = Math.max((right - left) / 2 / Math.tan(hfov / 2), (top - bottom) / 2 / Math.tan(vfov / 2)) * 1.04 + 0.4;
    const elev = 0.2;
    camera.position.set(cx - 0.15, cy + dist * Math.sin(elev), dist * Math.cos(elev));
    camera.lookAt(cx, cy - 0.02, 0);
    camera.updateProjectionMatrix();
  }

  // ── State and spring ──
  let out = L_MIN;
  let vel = 0;
  let open = false;
  let scroll = 0;
  let manual: number | null = null;
  let active = true;
  let raf = 0;
  let last = 0;
  let dragging = false;
  let dragStartX = 0;
  let dragStartOut = 0;
  let moved = false;
  const samples: { t: number; out: number }[] = [];

  // Wide: scroll, hover, focus or pin pull the whole roll out. Narrow: it starts out, with
  // 1A and 2A next to the canister; swiping left rewinds to the next frame.
  const autoTarget = () => (layout === 'wide' ? (open ? L_MAX : L_MIN + (L_MAX - L_MIN) * scroll) : L_MAX);
  const target = () => (manual ?? autoTarget());
  const nearestStop = (value: number) => {
    let best = 0;
    for (let k = 1; k < FRAMES; k++) if (Math.abs(stop(k) - value) < Math.abs(stop(best) - value)) best = k;
    return best;
  };

  function renderNow() {
    shapeFilm(out);
    renderer.render(scene, camera);
  }

  function tick(now: number) {
    raf = 0;
    const dt = Math.min(0.05, last ? (now - last) / 1000 : 1 / 60);
    last = now;
    if (!dragging) {
      // Slightly underdamped spring: the film settles with a hint of give.
      const k = 70;
      const c = 2 * Math.sqrt(k) * 0.82;
      const a = k * (target() - out) - c * vel;
      vel += a * dt;
      out += vel * dt;
      out = Math.min(L_MAX + 0.25, Math.max(0.05, out));
    }
    renderNow();
    const settled = !dragging && Math.abs(target() - out) < 1e-4 && Math.abs(vel) < 1e-4;
    if (settled) {
      out = target();
      vel = 0;
      renderNow();
      last = 0;
      return;
    }
    if (active) raf = requestAnimationFrame(tick);
  }

  function wake() {
    if (!active || raf) return;
    last = 0;
    raf = requestAnimationFrame(tick);
  }

  // ── Pointer: drag to pull or rewind, click a frame or the canister ──
  const ray = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  function pick(event: PointerEvent): { kind: 'frame'; index: number } | { kind: 'canister' } | null {
    const rect = canvas.getBoundingClientRect();
    ndc.set(((event.clientX - rect.left) / rect.width) * 2 - 1, -((event.clientY - rect.top) / rect.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const hits = ray.intersectObjects([film, body, knob, ...canister.children], false);
    const hit = hits[0];
    if (!hit) return null;
    if (hit.object !== film) return { kind: 'canister' };
    if (!hit.uv) return null;
    const m = (1 - hit.uv.x) * L_TOTAL - LEADER;
    const j = Math.floor(m / PITCH);
    const inPhoto = m - j * PITCH > GAP / 2 - 0.02 && m - j * PITCH < GAP / 2 + PHOTO_W + 0.02;
    return j >= 0 && j < FRAMES && inPhoto ? { kind: 'frame', index: FRAMES - 1 - j } : null;
  }
  const worldPerPx = () => (2 * camera.position.length() * Math.tan((camera.fov * Math.PI) / 360)) / height;

  function onDown(event: PointerEvent) {
    if (event.button !== 0) return;
    dragging = true;
    moved = false;
    dragStartX = event.clientX;
    dragStartOut = out;
    vel = 0;
    samples.length = 0;
    samples.push({ t: performance.now(), out });
    canvas.setPointerCapture(event.pointerId);
    canvas.style.cursor = 'grabbing';
  }
  function onMove(event: PointerEvent) {
    if (!dragging) {
      if (event.pointerType === 'mouse') canvas.style.cursor = pick(event) ? 'pointer' : 'grab';
      return;
    }
    const dx = event.clientX - dragStartX;
    if (Math.abs(dx) > 6) moved = true;
    if (!moved) return;
    // Film flows right: dragging right pulls it out, dragging left rewinds it.
    let next = dragStartOut + dx * worldPerPx();
    if (next > L_MAX) next = L_MAX + (next - L_MAX) * 0.3;
    if (next < L_MIN * 0.6) next = L_MIN * 0.6 - (L_MIN * 0.6 - next) * 0.3;
    out = next;
    const now = performance.now();
    samples.push({ t: now, out });
    while (samples.length > 2 && now - samples[0].t > 100) samples.shift();
    wake();
  }
  function onUp(event: PointerEvent) {
    if (!dragging) return;
    dragging = false;
    canvas.style.cursor = 'grab';
    if (canvas.hasPointerCapture(event.pointerId)) canvas.releasePointerCapture(event.pointerId);
    if (!moved) {
      const hit = pick(event);
      if (hit?.kind === 'frame') options.onSelect(hit.index);
      else if (hit?.kind === 'canister') options.onCanister();
      return;
    }
    const first = samples[0];
    const lastSample = samples[samples.length - 1];
    const v = lastSample.t > first.t ? ((lastSample.out - first.out) / (lastSample.t - first.t)) * 1000 : 0;
    // Inertia: throw the film, then rest on the nearest frame. On a phone a swipe moves one
    // frame at most (carousel feel); with a mouse the throw can travel further.
    let k = nearestStop(out + v * 0.22);
    if (layout === 'narrow') {
      const from = nearestStop(dragStartOut);
      k = Math.max(from - 1, Math.min(from + 1, k));
    }
    manual = stop(k);
    vel = v;
    options.onStop?.(k);
    wake();
  }
  canvas.addEventListener('pointerdown', onDown);
  canvas.addEventListener('pointermove', onMove);
  canvas.addEventListener('pointerup', onUp);
  canvas.addEventListener('pointercancel', onUp);
  const onLeave = () => {
    if (!dragging) canvas.style.cursor = 'grab';
  };
  canvas.addEventListener('pointerleave', onLeave);

  host.appendChild(canvas);

  const api: Reel = {
    setOpen(next) {
      if (open === next) return;
      open = next;
      if (layout === 'wide') manual = null;
      wake();
    },
    setScroll(p) {
      const next = Math.min(1, Math.max(0, p));
      if (Math.abs(next - scroll) < 0.002) return;
      scroll = next;
      if (layout === 'wide' && manual === null) wake();
    },
    setHighlight(next) {
      if (highlight === next) return;
      highlight = next;
      drawFilm(filmCanvas, frames, images, theme, highlight);
      filmTex.needsUpdate = true;
      if (raf) return;
      renderNow();
    },
    goTo(k) {
      manual = layout === 'wide' ? L_MAX : stop(Math.max(0, Math.min(FRAMES - 1, k)));
      wake();
    },
    advance() {
      const current = nearestStop(target());
      const next = current >= FRAMES - 1 ? 0 : current + 1;
      manual = stop(next);
      options.onStop?.(next);
      wake();
    },
    getFrameScreenRect(k) {
      if (k < 0 || k >= FRAMES) return null;
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return null;
      const pts = centerline(Math.max(0.02, out), SEGMENTS);
      const targetM = LEADER + (FRAMES - 1 - k) * PITCH + GAP / 2 + PHOTO_W / 2;
      let best = pts[0];
      let bestDist = Math.abs(pts[0].m - targetM);
      for (let i = 1; i < pts.length; i++) {
        const d = Math.abs(pts[i].m - targetM);
        if (d < bestDist) {
          bestDist = d;
          best = pts[i];
        }
      }
      const center = new THREE.Vector3(best.x, 0, best.z).project(camera);
      const top = new THREE.Vector3(best.x, PHOTO_H / 2, best.z).project(camera);
      const bottom = new THREE.Vector3(best.x, -PHOTO_H / 2, best.z).project(camera);
      const px = rect.left + ((center.x + 1) / 2) * rect.width;
      const py = rect.top + ((1 - center.y) / 2) * rect.height;
      const ph = Math.abs(((bottom.y - top.y) / 2) * rect.height);
      const pw = ph * (PHOTO_W / PHOTO_H);
      return { x: px, y: py, width: pw, height: ph };
    },
    setActive(next) {
      active = next;
      if (active) wake();
      else if (raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
    },
    resize(w, h, nextLayout) {
      width = Math.max(1, w);
      height = Math.max(1, h);
      if (nextLayout !== layout) {
        layout = nextLayout;
        manual = null;
      }
      renderer.setSize(width, height, false);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      fit();
      out = Math.min(Math.max(out, 0.05), L_MAX);
      renderNow();
      wake();
    },
    dispose() {
      if (raf) cancelAnimationFrame(raf);
      canvas.removeEventListener('pointerdown', onDown);
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerup', onUp);
      canvas.removeEventListener('pointercancel', onUp);
      canvas.removeEventListener('pointerleave', onLeave);
      scene.traverse((obj) => {
        const mesh = obj as THREE.Mesh;
        if (mesh.geometry) mesh.geometry.dispose();
        const mat = mesh.material as THREE.Material | THREE.Material[] | undefined;
        if (Array.isArray(mat)) mat.forEach((m) => m.dispose());
        else mat?.dispose();
      });
      film.customDepthMaterial?.dispose();
      filmTex.dispose();
      labelTex.dispose();
      envTex.dispose();
      pmrem.dispose();
      renderer.dispose();
      // Release the GL context now instead of at GC (browsers cap live contexts at ~16).
      renderer.forceContextLoss();
      canvas.remove();
    },
  };

  // Compile every material's shaders off the main thread (KHR_parallel_shader_compile)
  // so the first render below no longer stalls for ~100 ms compiling them in one task.
  await renderer.compileAsync(scene, camera);
  const rect = host.getBoundingClientRect();
  api.resize(rect.width, rect.height, layout);
  return api;
}
