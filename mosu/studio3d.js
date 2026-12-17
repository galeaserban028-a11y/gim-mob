// Moșu' la Știri — studio TV 3D (three.js r160, MIT).
// Randează decorul real 3D: perete video curbat, masă de știri, lumini, podea lucioasă cu reflexie.
// Personajul e un panou cu textura desenată (2.5D), așa că primește paralaxă reală când se mișcă camera.
import * as THREE from './vendor/three.module.min.js';
import { buildChar, PEOPLE } from './chars3d.js';

const S3D = { ok: false };
let R, scene, cam, world, charMat, charPlane, wallTex, wallC, sideTexL, logoMesh, ledMats = [], spotCones = [], lastPic = null, lastSize = '', redLed, monMat;

function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
const FONT = (w, s) => `${w} ${s}px Montserrat, "Arial Black", Arial, sans-serif`;

function brandScreen(g, w, h) {
  const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#c0142a'); gr.addColorStop(1, '#2a0710'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.fillStyle = 'rgba(255,255,255,.05)'; for (let y = 0; y < h; y += 6) g.fillRect(0, y, w, 2);
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff'; g.font = FONT(900, 120); g.fillText('ȘTIRI', w / 2, h * 0.42);
  g.font = FONT(800, 34); g.fillStyle = 'rgba(255,255,255,.9)';
  g.fillText(new Date().toLocaleDateString('ro-RO', { day: 'numeric', month: 'long' }).toLocaleUpperCase('ro'), w / 2, h * 0.66);
}
function logoPanel(g, w, h) {
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#f0243c'); gr.addColorStop(1, '#9c0a1a'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.fillStyle = 'rgba(255,255,255,.28)'; g.fillRect(10, 6, w - 20, 4);
  g.strokeStyle = '#fff'; g.lineWidth = 6; g.beginPath(); g.arc(70, h / 2, 34, 0, 7); g.stroke(); g.beginPath(); g.ellipse(70, h / 2, 14, 34, 0, 0, 7); g.stroke(); g.beginPath(); g.moveTo(36, h / 2); g.lineTo(104, h / 2); g.stroke();
  g.fillStyle = '#fff'; g.font = FONT(900, 64); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText("MOȘU' LA ȘTIRI", w / 2 + 40, h / 2 + 3);
}

function build() {
  const c = document.createElement('canvas');
  R = new THREE.WebGLRenderer({ canvas: c, antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
  R.outputColorSpace = THREE.SRGBColorSpace; R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.05;
  R.setClearColor(0x03060c, 1);
  scene = new THREE.Scene(); scene.fog = new THREE.FogExp2(0x040914, 0.045);
  cam = new THREE.PerspectiveCamera(36, 1080 / 1920, 0.1, 80);
  world = new THREE.Group(); scene.add(world);

  // lights
  scene.add(new THREE.HemisphereLight(0xffd9b0, 0x0a0608, 0.6));
  const key = new THREE.DirectionalLight(0xffd2a0, 1.8); key.position.set(3, 5, 7); scene.add(key);
  const fill = new THREE.DirectionalLight(0x6f9cff, 0.5); fill.position.set(-5, 2, 4); scene.add(fill);
  for (const [x, col, it] of [[-4.5, 0xff9a4a, 26], [4.5, 0xff9a4a, 26], [0, 0xff2a44, 6]]) { const p = new THREE.PointLight(col, it, 14, 1.6); p.position.set(x, x ? 3.2 : 1.1, x ? -1.5 : 2.2); scene.add(p) }

  // floor: dark, semi-transparent over a mirrored copy of the set = glossy reflection
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.MeshLambertMaterial({ color: 0x0a1222, transparent: true, opacity: 0.82 }));
  floor.rotation.x = -Math.PI / 2; floor.renderOrder = 1; scene.add(floor);
  // floor light rings around the desk
  for (const [r, col, op] of [[3.3, 0x2f7bff, 0.55], [4.4, 0x2f7bff, 0.25]]) {
    const ring = new THREE.Mesh(new THREE.RingGeometry(r, r + 0.035, 128), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false }));
    ring.rotation.x = -Math.PI / 2; ring.position.set(0, 0.005, -1.2); ring.renderOrder = 2; scene.add(ring);
  }

  // curved video wall
  wallC = document.createElement('canvas'); wallC.width = 1280; wallC.height = 560;
  wallTex = new THREE.CanvasTexture(wallC); wallTex.colorSpace = THREE.SRGBColorSpace; wallTex.wrapS = THREE.RepeatWrapping; wallTex.repeat.x = -1; wallTex.offset.x = 1; wallTex.anisotropy = 4;
  const WR = 8, WTH = 1.0, wallCZ = 4.6;
  const bez = new THREE.Mesh(new THREE.CylinderGeometry(WR + 0.06, WR + 0.06, 3.65, 64, 1, true, Math.PI - WTH / 2 - 0.02, WTH + 0.04), new THREE.MeshLambertMaterial({ color: 0x05080f, side: THREE.BackSide }));
  bez.position.set(0, 2.75, wallCZ); world.add(bez);
  const wall = new THREE.Mesh(new THREE.CylinderGeometry(WR, WR, 3.4, 64, 1, true, Math.PI - WTH / 2, WTH), new THREE.MeshBasicMaterial({ map: wallTex, side: THREE.BackSide, toneMapped: false }));
  wall.position.set(0, 2.75, wallCZ); world.add(wall);
  // glow halo behind the wall
  const halo = new THREE.Mesh(new THREE.PlaneGeometry(10, 5.2), new THREE.MeshBasicMaterial({ map: canvasTex(256, 128, (g, w, h) => { const r = g.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, w / 2); r.addColorStop(0, 'rgba(70,140,255,.55)'); r.addColorStop(1, 'rgba(70,140,255,0)'); g.fillStyle = r; g.fillRect(0, 0, w, h) }), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
  halo.position.set(0, 2.75, -3.6); world.add(halo);

  // back LED columns
  for (let k = 0; k < 18; k++) {
    const side = k < 9 ? -1 : 1, j = k % 9, x = side * (4.3 + j * 0.62), z = -3.0 - j * 0.35;
    const m = new THREE.MeshBasicMaterial({ color: 0x2a5cc8, toneMapped: false }); ledMats.push(m);
    const col = new THREE.Mesh(new THREE.BoxGeometry(0.36, 4.4, 0.06), m); col.position.set(x, 2.5, z); col.rotation.y = -side * 0.35; world.add(col);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.03, 0.07), new THREE.MeshBasicMaterial({ color: 0xa8ccff })); cap.position.set(x, 4.72, z + 0.01); cap.rotation.y = col.rotation.y; world.add(cap);
  }
  // side brand screens
  sideTexL = canvasTex(512, 600, brandScreen);
  for (const s of [-1, 1]) {
    const fr = new THREE.Mesh(new THREE.BoxGeometry(1.75, 2.0, 0.08), new THREE.MeshLambertMaterial({ color: 0x05080f }));
    fr.position.set(s * 3.55, 2.25, -1.85); fr.rotation.y = -s * 0.62; world.add(fr);
    const sc = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.86), new THREE.MeshBasicMaterial({ map: sideTexL, toneMapped: false }));
    sc.position.copy(fr.position).add(new THREE.Vector3(-s * Math.sin(0.62) * 0.05, 0, Math.cos(0.62) * 0.05)); sc.rotation.y = fr.rotation.y; world.add(sc);
  }
  // ceiling truss + spotlights with soft light cones
  const truss = new THREE.MeshLambertMaterial({ color: 0x1a1f2a });
  for (const z of [-2.2, 1.0]) { const b = new THREE.Mesh(new THREE.BoxGeometry(16, 0.14, 0.14), truss); b.position.set(0, 5.3, z); world.add(b) }
  const coneTex = canvasTex(64, 256, (g, w, h) => { const l = g.createLinearGradient(0, 0, 0, h); l.addColorStop(0, 'rgba(255,255,255,.9)'); l.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = l; g.fillRect(0, 0, w, h) });
  for (let k = 0; k < 7; k++) {
    const x = (k - 3) * 1.9, z = -2.2;
    const can = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.17, 0.32, 20), truss); can.position.set(x, 5.08, z); world.add(can);
    const lens = new THREE.Mesh(new THREE.CircleGeometry(0.15, 24), new THREE.MeshBasicMaterial({ color: 0xdbe9ff, toneMapped: false })); lens.rotation.x = Math.PI / 2; lens.position.set(x, 4.91, z); world.add(lens);
    const cone = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 1.25, 4.8, 32, 1, true), new THREE.MeshBasicMaterial({ map: coneTex, color: 0x9cc4ff, transparent: true, opacity: 0.11, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
    cone.position.set(x, 2.5, z); cone.renderOrder = 5; world.add(cone); spotCones.push(cone);
  }

  // news desk: crescent, glass top, red LED edge
  const cz = -1.75, Ro = 2.95, Ri = 2.05, span = 0.62, sh = new THREE.Shape();
  for (let i = 0; i <= 40; i++) { const a = -span + 2 * span * i / 40, x = Ro * Math.sin(a), z = cz + Ro * Math.cos(a); i ? sh.lineTo(x, -z) : sh.moveTo(x, -z) }
  for (let i = 40; i >= 0; i--) { const a = -span + 2 * span * i / 40; sh.lineTo(Ri * Math.sin(a), -(cz + Ri * Math.cos(a))) }
  S3D._edge = Array.from({ length: 25 }, (_, i) => { const a = span - 2 * span * i / 24; return new THREE.Vector3(Ri * Math.sin(a), 1.0, cz + Ri * Math.cos(a)) });
  const dg = new THREE.ExtrudeGeometry(sh, { depth: 0.98, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02, bevelSegments: 2, curveSegments: 40 }); dg.rotateX(-Math.PI / 2);
  const desk = new THREE.Mesh(dg, [new THREE.MeshLambertMaterial({ color: 0x1a2a4a }), new THREE.MeshLambertMaterial({ color: 0x101a30 })]);
  world.add(desk);
  const arc = (r, y) => new THREE.CatmullRomCurve3(Array.from({ length: 41 }, (_, i) => { const a = -span + 2 * span * i / 40; return new THREE.Vector3((r) * Math.sin(a), y, cz + r * Math.cos(a)) }));
  redLed = new THREE.MeshBasicMaterial({ color: 0xff2b46, toneMapped: false });
  world.add(new THREE.Mesh(new THREE.TubeGeometry(arc(Ro + 0.035, 0.86), 80, 0.022, 8), redLed));
  world.add(new THREE.Mesh(new THREE.TubeGeometry(arc(Ro + 0.04, 0.86), 80, 0.07, 8), new THREE.MeshBasicMaterial({ color: 0xff2b46, transparent: true, opacity: 0.22, blending: THREE.AdditiveBlending, depthWrite: false })));
  world.add(new THREE.Mesh(new THREE.TubeGeometry(arc(Ro + 0.03, 0.05), 80, 0.018, 8), new THREE.MeshBasicMaterial({ color: 0x3a86ff, toneMapped: false })));
  // logo on the desk front
  logoMesh = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.22), new THREE.MeshBasicMaterial({ map: canvasTex(1024, 150, logoPanel), toneMapped: false }));
  logoMesh.position.set(0, 0.52, cz + Ro + 0.035); scene.add(logoMesh);
  // props: monitor + papers
  const mon = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.32, 0.03), new THREE.MeshLambertMaterial({ color: 0x080b12 })); mon.position.set(1.25, 1.17, 0.62); mon.rotation.y = -0.5; world.add(mon);
  monMat = new THREE.MeshBasicMaterial({ color: 0x2b6cff, toneMapped: false });
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.45, 0.27), monMat); scr.position.copy(mon.position).add(new THREE.Vector3(Math.sin(-0.5) * 0.02, 0, Math.cos(-0.5) * 0.02)); scr.rotation.y = -0.5; world.add(scr);
  const paper = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.01, 0.3), new THREE.MeshLambertMaterial({ color: 0xf0f2f5 })); paper.position.set(-0.95, 1.005, 0.75); paper.rotation.y = 0.25; world.add(paper);
  const pen = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.3, 8), new THREE.MeshLambertMaterial({ color: 0xffd60a })); pen.rotation.z = Math.PI / 2; pen.rotation.y = 0.4; pen.position.set(-0.7, 1.02, 0.85); world.add(pen);

  // reflection: mirrored copy of the set under the floor
  const mir = world.clone(); mir.scale.y = -1; mir.traverse(o => { if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => m.side = THREE.DoubleSide) }); scene.add(mir);

  // presenter card (2.5D) — not reflected (hidden behind the desk anyway)
  charMat = new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, toneMapped: false });
  charPlane = new THREE.Mesh(new THREE.PlaneGeometry(1.62, 2.88), charMat); charPlane.position.set(0, 1.9, -0.05); charPlane.renderOrder = 3; scene.add(charPlane);
  S3D.ok = true;
}

function paintWall(pic, L) {
  const g = wallC.getContext('2d'), w = wallC.width, h = wallC.height;
  if (pic && pic.img) {
    const im = pic.img, s = Math.max(w / im.width, h / im.height), dw = im.width * s, dh = im.height * s; g.drawImage(im, (w - dw) / 2, (h - dh) / 2, dw, dh);
    g.fillStyle = 'rgba(10,20,45,.18)'; g.fillRect(0, 0, w, h);
    if (pic.credit) { g.font = FONT(600, 18); g.fillStyle = 'rgba(255,255,255,.8)'; g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.fillText(String(pic.credit).slice(0, 80), 18, h - 16) }
  } else {
    const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#8a0f1c'); gr.addColorStop(1, '#16060b'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.font = FONT(900, 96); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText("MOȘU' LA ȘTIRI", w / 2, h / 2);
  }
  g.fillStyle = 'rgba(255,255,255,.035)'; for (let y = 0; y < h; y += 5) g.fillRect(0, y, w, 2);
  g.strokeStyle = 'rgba(0,0,0,.6)'; g.lineWidth = 4; for (let k = 1; k < 5; k++) { g.beginPath(); g.moveTo(w * k / 5, 0); g.lineTo(w * k / 5, h); g.stroke() } g.beginPath(); g.moveTo(0, h / 2); g.lineTo(w, h / 2); g.stroke();
  wallTex.needsUpdate = true;
}

const ez = x => x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x);
// shots: 0 wide, 1 medium, 2 close. Camera always drifts (dolly + small orbit) so the set shows real depth.
function camFor(L, shot, lt, t) {
  const d = ez(Math.min(1, lt / 6)), orb = Math.sin(t * 0.13) * 0.16 + (shot === 1 ? 0.1 : shot === 2 ? -0.06 : 0);
  // [distance, camY, lookY, lookX]
  const P = L ? [[8.6, 2.15, 1.95, 1.35], [5.2, 1.95, 1.85, 0.55], [3.3, 1.95, 1.9, 0.12]] : [[5.9, 1.95, 1.62, 0], [4.1, 1.95, 1.72, 0], [2.7, 1.95, 1.86, 0]];
  const [dist0, cy, ly, lx] = P[shot], dist = dist0 * (1 - 0.06 * d);
  cam.position.set(lx + Math.sin(orb) * dist, cy + 0.05 * Math.sin(t * 0.21), Math.cos(orb) * dist - 0.05);
  cam.lookAt(lx, ly, -0.05); cam.fov = L ? 30 : 38; cam.aspect = L ? 16 / 9 : 9 / 16; cam.updateProjectionMatrix();
}

// opts: {L, shot, lt, t, pic, ch (canvas with presenter), W, H, scale}
let lastKey = '';
S3D.render = o => {
  if (!S3D.ok) return null;
  // animation "on twos": the 3D set is redrawn 15 times a second (half the work, same look)
  const fkey = [window.NOTWOS ? Math.random() : Math.floor((o.t || 0) * 15), o.shot, o.L, o.W, o.H, o.pic && o.pic.img && (o.pic.img.src || o.pic.img.width)].join('|');
  if (fkey === lastKey && !(o.ch && !o.overlay)) return R.domElement; lastKey = fkey;
  const sc = o.scale || 1, w = Math.round(o.W * sc), h = Math.round(o.H * sc), key = w + 'x' + h;
  if (key !== lastSize) { R.setSize(w, h, false); lastSize = key }
  if (o.pic !== lastPic || o.L !== S3D._L) { paintWall(o.pic, o.L); lastPic = o.pic; S3D._L = o.L }
  logoMesh.visible = !!o.L;
  if (o.ch && !o.overlay) { if (!charMat.map || charMat.map.image !== o.ch) { charMat.map = new THREE.CanvasTexture(o.ch); charMat.map.colorSpace = THREE.SRGBColorSpace; charMat.needsUpdate = true } charMat.map.needsUpdate = true; charPlane.visible = true } else charPlane.visible = false;
  S3D._W = o.W; S3D._H = o.H;
  const t = o.t || 0;
  ledMats.forEach((m, i) => { const p = (Math.sin(t * 0.9 + i * 0.7) + 1) / 2; if (i % 3 === 1) m.color.setRGB(0.55 + 0.3 * p, 0.26 + 0.16 * p, 0.08 + 0.05 * p); else m.color.setRGB(0.05 + 0.08 * p, 0.10 + 0.13 * p, 0.28 + 0.3 * p) });
  spotCones.forEach((c, i) => { c.material.opacity = 0.08 + 0.04 * Math.sin(t * 0.7 + i) });
  monMat.color.setRGB(0.1, 0.28 + 0.08 * Math.sin(t * 2), 0.9);
  camFor(!!o.L, o.shot || 0, o.lt || 0, t);
  R.render(scene, cam);
  return R.domElement;
};
const prj = (v, W, H) => { const p = v.clone().project(cam); return [(p.x + 1) / 2 * W, (1 - p.y) / 2 * H] };
// where the presenter card lands on screen + the desk edge that hides his lower body (for a sharp 2D overlay)
S3D.layout = () => {
  const W = S3D._W, H = S3D._H, cp = charPlane.position, hw = 0.81, hh = 1.44;
  const tl = prj(new THREE.Vector3(cp.x - hw, cp.y + hh, cp.z), W, H), br = prj(new THREE.Vector3(cp.x + hw, cp.y - hh, cp.z), W, H);
  return { x: tl[0], y: tl[1], w: br[0] - tl[0], h: br[1] - tl[1], edge: S3D._edge.map(v => prj(v, W, H)) };
};

// ---- personaje 3D: randare separată, fundal transparent, încadrate ca vechile desene (1080×1920, capul la ~45% de sus) ----
let R2 = null, scene2 = null, cam2 = null; const MODELS = {};
function initChars() {
  const c = document.createElement('canvas');
  R2 = new THREE.WebGLRenderer({ canvas: c, antialias: true, alpha: true, preserveDrawingBuffer: true }); R2.setClearColor(0x000000, 0);
  R2.outputColorSpace = THREE.SRGBColorSpace; R2.setSize(540, 960, false);
  scene2 = new THREE.Scene();
  scene2.add(new THREE.HemisphereLight(0xd6e4ff, 0x3a2a24, 1.25));
  const key = new THREE.DirectionalLight(0xfff0dd, 2.3); key.position.set(2.5, 3, 4); scene2.add(key);
  const rim = new THREE.DirectionalLight(0x7fb0ff, 1.8); rim.position.set(-3, 2.5, -3); scene2.add(rim);
  const rim2 = new THREE.DirectionalLight(0xffc0a0, 0.8); rim2.position.set(3, 1, -3); scene2.add(rim2);
  cam2 = new THREE.OrthographicCamera(-0.715, 0.715, 1.27, -1.27, 0.1, 30);
}
S3D.charOk = false;
const charKey = {};
S3D.renderChar = (name, S) => {
  try {
    const ck = name + '|' + Math.floor((S.t || 0) * 15);
    if (!S._nocache && charKey.k === ck && R2) return R2.domElement; charKey.k = S._nocache ? '' : ck;
    if (!R2) initChars();
    if (!MODELS[name]) { MODELS[name] = buildChar(name); scene2.add(MODELS[name]) }
    for (const k in MODELS) MODELS[k].visible = k === name;
    const m = MODELS[name]; m.userData.update(S); m.rotation.y = (S.turn || 0) * 0.15;
    const h = name === 'mosu' ? 1 : (PEOPLE[name] ? PEOPLE[name].height : 1), headY = 0.72 * h;
    const top = headY + 0.448 * 2.54; cam2.top = top - headY; cam2.bottom = top - 2.54 - headY; cam2.updateProjectionMatrix();
    cam2.position.set(0, headY, 6); cam2.lookAt(0, headY, 0);
    R2.render(scene2, cam2); return R2.domElement;
  } catch (e) { console.warn('3D personaj:', e && e.message); return null }
};

try {
  const probe = document.createElement('canvas');
  if (probe.getContext('webgl2') || probe.getContext('webgl')) { build(); S3D.charOk = true }
} catch (e) { console.warn('3D studio off:', e && e.message); S3D.ok = false }
window.S3D = S3D;
