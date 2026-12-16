// Personaje 3D (three.js, toon shading + contur), construite din forme, cu „schelet” din grupuri.
// Mișcarea vine din același regizor ca 2D (MosuRig.direct → S): gură, ochi, sprâncene, cap, brațe.
import * as THREE from './vendor/three.module.min.js';

let GRAD = null;
function grad() {
  if (GRAD) return GRAD;
  const d = new Uint8Array([90, 170, 235, 255]); GRAD = new THREE.DataTexture(d, 4, 1, THREE.RedFormat);
  GRAD.minFilter = GRAD.magFilter = THREE.NearestFilter; GRAD.needsUpdate = true; return GRAD;
}
const M = (c, o = {}) => new THREE.MeshToonMaterial(Object.assign({ color: c, gradientMap: grad() }, o));
const INK = new THREE.MeshBasicMaterial({ color: 0x24140c, side: THREE.BackSide });
// mesh + contur (inverted hull)
function mk(geo, mat, ol = 0.012, parent) {
  const m = new THREE.Mesh(geo, mat);
  if (ol) { const o = new THREE.Mesh(geo, INK); o.scale.setScalar(1 + ol / Math.max(0.05, geo.boundingSphere ? geo.boundingSphere.radius : (geo.computeBoundingSphere(), geo.boundingSphere.radius))); m.add(o) }
  if (parent) parent.add(m); return m;
}
const sph = (r, ws = 32, hs = 24) => new THREE.SphereGeometry(r, ws, hs);
const cap = (r, l) => new THREE.CapsuleGeometry(r, l, 8, 20);
const lerp = (a, b, k) => a + (b - a) * k;

// ---------- Moșu' ----------
export function buildMosu() {
  const C = { skin: 0xf2c29c, skinD: 0xe0a67e, beard: 0xf7f8fb, cap: 0x6e5b48, capD: 0x4b3e31, vest: 0x2f5c45, shirt: 0xf3efe6, red: 0xe8173a, frame: 0x3d2b1f, blush: 0xf0a090 };
  const root = new THREE.Group(), body = new THREE.Group(), neck = new THREE.Group(), head = new THREE.Group();
  root.add(body); body.add(neck); neck.add(head);
  neck.position.set(0, 0.5, 0); head.position.set(0, 0.2, 0); head.scale.setScalar(1.5);

  // torso: lathe profile (shoulders -> belly)
  const prof = [[0.0, -0.9], [0.36, -0.9], [0.4, -0.5], [0.38, -0.1], [0.34, 0.3], [0.28, 0.52], [0.14, 0.62], [0.0, 0.64]].map(p => new THREE.Vector2(p[0], p[1]));
  const torsoG = new THREE.LatheGeometry(prof, 40); const torso = mk(torsoG, M(C.shirt), 0.012, body); torso.scale.set(1.15, 0.8, 0.8);
  // vest: same lathe, slightly bigger, open at the front (thetaLength)
  const vest = mk(new THREE.LatheGeometry(prof.map(v => new THREE.Vector2(v.x * 1.03 + 0.004, v.y)), 40, Math.PI * 0.17, Math.PI * 1.66), M(C.vest, { side: THREE.DoubleSide }), 0.012, body); vest.scale.copy(torso.scale);
  for (const y of [0.1, -0.1, -0.3]) { const b = mk(sph(0.022, 12, 8), M(0xc9b27a), 0.004, body); b.position.set(0, y, 0.33) }
  // bow tie
  const bow = new THREE.Group(); bow.position.set(0, 0.36, 0.3); bow.scale.setScalar(1.25); body.add(bow);
  for (const s of [-1, 1]) { const w = mk(new THREE.ConeGeometry(0.07, 0.13, 4), M(C.red), 0.01, bow); w.rotation.z = s * Math.PI / 2; w.position.x = s * 0.065; w.scale.set(1, 1, 0.45) }
  mk(sph(0.032, 16, 12), M(0xc8102e), 0.006, bow);
  // neck
  mk(new THREE.CylinderGeometry(0.075, 0.09, 0.2, 20), M(C.skinD), 0.008, neck).position.y = 0.04;

  // head (slightly egg shaped)
  const skull = mk(sph(0.2), M(C.skin), 0.008, head); skull.scale.set(0.95, 1.12, 0.98);
  for (const s of [-1, 1]) { const e = mk(sph(0.05, 16, 12), M(C.skinD), 0.006, head); e.position.set(s * 0.19, 0.0, -0.01); e.scale.set(0.5, 1, 0.8) }
  // nose
  const nose = mk(sph(0.055, 20, 16), M(C.skinD), 0.006, head); nose.position.set(0, -0.02, 0.2); nose.scale.set(0.85, 1, 1.1);
  // cheeks
  for (const s of [-1, 1]) { const c = new THREE.Mesh(sph(0.045, 16, 12), M(C.blush, { transparent: true, opacity: 0.55 })); c.position.set(s * 0.11, -0.04, 0.155); c.scale.set(1, 0.6, 0.3); head.add(c) }
  // eyes with eyelids
  const eyes = [];
  for (const s of [-1, 1]) {
    const g = new THREE.Group(); g.position.set(s * 0.075, 0.06, 0.165); head.add(g);
    mk(sph(0.034, 20, 16), M(0xffffff), 0.004, g);
    const iris = new THREE.Group(); g.add(iris);
    const ir = new THREE.Mesh(new THREE.CircleGeometry(0.019, 24), new THREE.MeshBasicMaterial({ color: 0x5b3a22 })); ir.position.z = 0.033; iris.add(ir);
    const pu = new THREE.Mesh(new THREE.CircleGeometry(0.01, 20), new THREE.MeshBasicMaterial({ color: 0x120a06 })); pu.position.z = 0.0335; iris.add(pu);
    const hl = new THREE.Mesh(new THREE.CircleGeometry(0.005, 12), new THREE.MeshBasicMaterial({ color: 0xffffff })); hl.position.set(0.006, 0.007, 0.034); iris.add(hl);
    const lid = mk(new THREE.SphereGeometry(0.037, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), M(C.skin, { side: THREE.DoubleSide }), 0, g); // upper half-shell
    const brow = mk(cap(0.013, 0.07), M(C.beard), 0.004, head); brow.rotation.z = Math.PI / 2; brow.position.set(s * 0.078, 0.125, 0.17);
    eyes.push({ g, iris, lid, brow, s });
  }
  // glasses
  const glass = new THREE.Group(); glass.position.set(0, 0.06, 0.2); head.add(glass);
  for (const s of [-1, 1]) {
    const r = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.007, 10, 40), M(C.frame)); r.position.x = s * 0.075; glass.add(r);
    const l = new THREE.Mesh(new THREE.CircleGeometry(0.052, 32), new THREE.MeshBasicMaterial({ color: 0xcfe3ff, transparent: true, opacity: 0.12, depthWrite: false })); l.position.x = s * 0.075; glass.add(l);
    const tm = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.2, 8), M(C.frame)); tm.rotation.x = Math.PI / 2; tm.position.set(s * 0.13, 0.005, -0.1); glass.add(tm);
  }
  const br = new THREE.Mesh(new THREE.TorusGeometry(0.02, 0.006, 8, 16, Math.PI), M(C.frame)); br.position.y = 0.005; glass.add(br);
  // mouth (dark inside) + jaw/beard group that drops when talking
  const jaw = new THREE.Group(); jaw.position.set(0, -0.08, 0.02); head.add(jaw);
  const mouth = new THREE.Mesh(sph(0.04, 20, 12), new THREE.MeshBasicMaterial({ color: 0x4a1612 })); mouth.position.set(0, 0.012, 0.2); mouth.scale.set(1, 0.15, 0.4); jaw.add(mouth);
  const teeth = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.012, 0.01), new THREE.MeshBasicMaterial({ color: 0xfbfbf6 })); teeth.position.set(0, 0.02, 0.212); jaw.add(teeth);
  // beard: cluster of fluffy spheres
  const beardMat = M(C.beard);
  const bl = [[0, -0.09, 0.07, 0.13, 1, 1.05], [-0.115, -0.02, 0.06, 0.08, 0.8, 1.2], [0.115, -0.02, 0.06, 0.08, 0.8, 1.2], [0, -0.17, 0.06, 0.085, 1, 1]];
  for (const [x, y, z, r, sx, sy] of bl) { const b = mk(sph(r, 28, 20), beardMat, 0.005, jaw); b.position.set(x, y, z); b.scale.set(sx, sy, 0.9) }
  // mustache
  const mus = new THREE.Group(); mus.position.set(0, -0.055, 0.21); head.add(mus);
  for (const s of [-1, 1]) { const m = mk(cap(0.026, 0.07), beardMat, 0.005, mus); m.rotation.z = s * (Math.PI / 2 - 0.35); m.position.x = s * 0.045 }
  // side hair
  for (const s of [-1, 1]) { const h = mk(sph(0.06, 16, 12), beardMat, 0.005, head); h.position.set(s * 0.19, 0.05, -0.03); h.scale.set(0.5, 1.1, 1) }
  // flat cap
  const capG = new THREE.Group(); capG.position.set(0, 0.13, 0); head.add(capG);
  const dome = mk(new THREE.SphereGeometry(0.215, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), M(C.cap), 0.008, capG); dome.scale.set(1.02, 0.62, 1.05);
  const brim = mk(new THREE.CylinderGeometry(0.2, 0.2, 0.025, 32, 1, false, -Math.PI / 2 - 0.9, 1.8), M(C.capD), 0.006, capG); brim.position.set(0, 0.0, 0.07); brim.scale.set(1.05, 1, 1.1); brim.rotation.x = 0.12;
  const btn = mk(sph(0.02, 12, 8), M(C.capD), 0.004, capG); btn.position.y = 0.135;
  // pencil behind the ear
  const pen = new THREE.Group(); pen.position.set(0.19, 0.11, -0.02); pen.rotation.set(0.3, 0, -0.5); head.add(pen);
  mk(new THREE.CylinderGeometry(0.012, 0.012, 0.22, 8), M(C.red), 0.004, pen);
  const tip = mk(new THREE.ConeGeometry(0.012, 0.04, 8), M(0xf2d2a0), 0.003, pen); tip.position.y = 0.13;

  // arms: shoulder -> upper -> elbow -> fore -> hand
  const arms = [];
  for (const s of [-1, 1]) {
    const sh = new THREE.Group(); sh.position.set(s * 0.4, 0.32, 0); body.add(sh);
    const up = mk(cap(0.085, 0.26), M(C.vest), 0.01, sh); up.position.y = -0.17;
    const el = new THREE.Group(); el.position.y = -0.34; sh.add(el);
    const fo = mk(cap(0.075, 0.22), M(C.vest), 0.01, el); fo.position.y = -0.14;
    const wr = new THREE.Group(); wr.position.y = -0.3; el.add(wr);
    const cuff = mk(new THREE.CylinderGeometry(0.07, 0.07, 0.05, 16), M(C.shirt), 0.006, wr); cuff.position.y = 0.02;
    const palm = mk(sph(0.065, 18, 14), M(C.skin), 0.006, wr); palm.position.y = -0.06; palm.scale.set(1, 1.1, 0.6);
    const fingers = [];
    for (let f = 0; f < 4; f++) { const fg = new THREE.Group(); fg.position.set((f - 1.5) * 0.028, -0.11, 0); wr.add(fg); const fm = mk(cap(0.014, 0.05), M(C.skin), 0.004, fg); fm.position.y = -0.03; fingers.push(fg) }
    const th = new THREE.Group(); th.position.set(-s * 0.05, -0.06, 0.02); wr.add(th); mk(cap(0.015, 0.04), M(C.skin), 0.004, th).position.y = -0.025; th.rotation.z = s * 0.9;
    arms.push({ s, sh, el, wr, fingers, th });
  }

  // ---- pose from the director state ----
  const POSE3 = { // [shoulder x-rot, shoulder z-rot, elbow x-rot, hand pose]
    rest: [-0.5, 0.25, -1.3, 'fist'], explainR: [-0.9, 0.5, -1.5, 'open'], explainL: [-0.9, 0.5, -1.5, 'open'], both: [-0.8, 0.75, -1.4, 'open'],
    point: [-1.4, 0.35, -1.9, 'point'], count: [-1.2, 0.4, -1.6, 'count'], you: [-1.0, 0.1, -0.9, 'point'], side: [-1.0, 0.8, -0.6, 'point']
  };
  function armPose(a, poseName, k, t, talk) {
    const sideOK = (poseName === 'explainR' || poseName === 'point' || poseName === 'count' || poseName === 'you') ? a.s > 0 : poseName === 'explainL' || poseName === 'side' ? a.s < 0 : poseName === 'both';
    return sideOK ? POSE3[poseName] : POSE3.rest;
  }
  function update(S) {
    const t = S.t;
    // body + head
    body.rotation.z = S.lean * 0.6; body.position.y = Math.sin(t * 1.6) * 0.004;
    neck.rotation.set(S.nod * 0.004, S.turn * 0.45, S.tilt);
    // eyes
    for (const e of eyes) {
      e.iris.rotation.set(-S.gy * 0.3, S.gx * 0.45, 0);
      const close = Math.min(1, S.blink + (S.squint || 0) * 0.3);
      e.lid.rotation.x = lerp(-1.9, -0.05, close); // shell swings down over the eye
      const raise = e.s < 0 ? S.brL : S.brR, inner = (S.frown || 0) - (S.worry || 0);
      e.brow.position.y = 0.125 + raise * 0.02; e.brow.rotation.z = Math.PI / 2 + e.s * inner * 0.25;
    }
    // mouth / jaw
    const v = { X: [1, 0], M: [0.9, 0], A: [1.1, 1], E: [1.25, 0.55], I: [1.1, 0.4], O: [0.75, 0.9], U: [0.55, 0.6], F: [1, 0.25], L: [1, 0.6], S: [1.15, 0.3] }[S.vis] || [1, 0];
    const op = v[1] * S.open;
    jaw.position.y = -0.08 - op * 0.03; mouth.scale.set(v[0] * (1 + S.smile * 0.2), 0.12 + op * 0.9, 0.4); teeth.visible = op > 0.15 && S.vis !== 'O' && S.vis !== 'U';
    mus.position.y = -0.055 + op * 0.006 + S.smile * 0.004; mus.rotation.z = Math.sin(t * 9) * op * 0.03;
    // arms
    const A = S.arms;
    for (const a of arms) {
      const p0 = armPose(a, A.from), p1 = armPose(a, A.to), k = A.k, jig = Math.sin(t * 3 + a.s) * 0.06 * S.talk;
      a.sh.rotation.x = lerp(p0[0], p1[0], k) + jig; a.sh.rotation.z = a.s * lerp(p0[1], p1[1], k);
      a.el.rotation.x = lerp(p0[2], p1[2], k) - jig; const pose = k > 0.5 ? p1[3] : p0[3];
      a.wr.rotation.set(pose === 'open' ? -0.4 : 0, 0, 0);
      a.fingers.forEach((f, i) => { const up = pose === 'open' || (pose === 'point' && i === (a.s > 0 ? 0 : 3)) || (pose === 'count' && i < (A.n || 3)); f.rotation.x = up ? 0 : 2.2; f.rotation.z = pose === 'open' ? (i - 1.5) * 0.15 : 0 });
      a.th.rotation.x = pose === 'open' ? 0 : 1.2;
    }
  }
  root.userData.update = update;
  return root;
}

// ---------- ceilalți: un constructor general, fiecare cu trăsăturile lui ----------
function tex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t }
export const PEOPLE = {
  bubi: { skin: 0xecc0a0, height: 1.08, width: 0.9, face: [0.86, 1.22, 0.94], hair: { style: 'mop', color: 0x6b4a2e }, eye: 0x7d8a6a, sleepy: 0.4, myopic: true, wall: 0.3, brow: 0x3b2516, thickBrow: true, smallNose: true, freckles: true,
    outfit: { kind: 'track', main: 0xf4f5f7, under: 0x121318, stripe: 0x111111 }, bandana: 0x22356b, chain: true, mic: true, lips: 0xc98a78 },
  bobo: { smallNose: true, skin: 0xf2c8a9, height: 0.92, width: 1.16, face: [1.05, 1.02, 1.0], hair: { style: 'curtain', color: 0xd8b264 }, eye: 0x6b4424, sleepy: 0.25, brow: 0x7a5430, stubble: 0xa8783e,
    outfit: { kind: 'tee', main: 0x16171b, print: 'bobo' }, mic: true, cheeks: 1.3, lips: 0xd99a88 },
  bianca: { skin: 0xf3cdb0, height: 0.98, width: 0.92, face: [0.9, 1.1, 0.95], hair: { style: 'curtain', color: 0xe9cf86, bob: true }, eye: 0x4f7aa8, brow: 0xb08d55, lashes: true, lips: 0xd05a72, smallNose: true, cheeks: 0.9,
    outfit: { kind: 'jacket', main: 0x1d2a4a, under: 0xf6f3ee }, earrings: 0xf0d48a },
  olga: { skin: 0xe9bb98, height: 1.0, width: 0.95, face: [0.92, 1.1, 0.95], hair: { style: 'long', color: 0x2a1a20 }, eye: 0x3b2a20, brow: 0x2a1a20, lashes: true, lips: 0xc0506a,
    outfit: { kind: 'robe', main: 0x6f33a8, star: 1 }, headband: 0x8a4fd0, earrings: 0xe2b53e, necklace: true },
  pensionara: { skin: 0xefc6a6, height: 0.9, width: 1.0, face: [0.95, 1.05, 0.95], hair: { style: 'bun', color: 0xc9cbd2 }, eye: 0x3b2a20, brow: 0xb8bac2, glasses: 'round-gold', wrinkles: true, lips: 0xc98a7a,
    outfit: { kind: 'cardigan', main: 0x6e4a8a, under: 0xf3efe6 } },
  sofer: { skin: 0xd9a57f, height: 1.0, width: 1.05, face: [0.98, 1.05, 0.98], hair: { style: 'short', color: 0x2a2018 }, eye: 0x3b2a20, brow: 0x2a2018, mustache: 0x2a2018, capBall: 0x22356b,
    outfit: { kind: 'jacket', main: 0x6b3f22, under: 0x8a8f99 } },
  profesoara: { skin: 0xf0c4a2, height: 0.96, width: 0.95, face: [0.93, 1.08, 0.95], hair: { style: 'bob', color: 0x7a4426 }, eye: 0x4a3020, brow: 0x5a3018, glasses: 'rect', earrings: 0xe2b53e, lips: 0xc4606a, lashes: true,
    outfit: { kind: 'blouse', main: 0x1f8a80, scarf: 0xf2c230 } },
  patron: { skin: 0xe6b48f, height: 1.02, width: 1.1, face: [0.98, 1.05, 0.98], hair: { style: 'short', color: 0x2a1c14 }, eye: 0x3b2a20, brow: 0x2a1c14, beard: 0x2a1c14,
    outfit: { kind: 'apron', main: 0x3f74bd, apron: 0xf3f1ea, text: 'BRUTĂRIE' } }
};
export function buildPerson(name) {
  const P = PEOPLE[name], C = { skin: P.skin }, skinD = new THREE.Color(P.skin).multiplyScalar(0.88).getHex();
  const root = new THREE.Group(), body = new THREE.Group(), neck = new THREE.Group(), head = new THREE.Group();
  root.add(body); body.add(neck); neck.add(head); body.scale.setScalar(P.height); const WX = P.width / P.height;
  neck.position.set(0, 0.5, 0); head.position.set(0, 0.2, 0); head.scale.setScalar(1.45 / P.height);
  const o = P.outfit;
  // torso
  const prof = [[0.0, -0.9], [0.36, -0.9], [0.4, -0.5], [0.38, -0.1], [0.34, 0.3], [0.28, 0.52], [0.14, 0.62], [0.0, 0.64]].map(p => new THREE.Vector2(p[0], p[1]));
  let torsoMat;
  if (o.kind === 'robe') torsoMat = M(0xffffff, { map: tex(512, 256, (g, w, h) => { g.fillStyle = '#6f33a8'; g.fillRect(0, 0, w, h); g.fillStyle = '#ffd36a'; for (let k = 0; k < 40; k++) { const x = (k * 97) % w, y = (k * 53) % h; g.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5, r = i % 2 ? 4 : 10; g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r) } g.fill() } }) });
  else torsoMat = M(o.kind === 'track' || o.kind === 'cardigan' || o.kind === 'jacket' ? o.under : o.main);
  const torso = mk(new THREE.LatheGeometry(prof, 40), torsoMat, 0.012, body); torso.scale.set(1.15 * WX, 0.8, 0.8 * Math.sqrt(WX));
  if (o.kind === 'track' || o.kind === 'cardigan' || o.kind === 'jacket') {
    const j = mk(new THREE.LatheGeometry(prof.map(v => new THREE.Vector2(v.x * 1.03 + 0.004, v.y)), 40, Math.PI * (o.kind === 'jacket' ? 0.12 : 0.2), Math.PI * (o.kind === 'jacket' ? 1.76 : 1.6)), M(o.main, { side: THREE.DoubleSide }), 0.012, body); j.scale.copy(torso.scale);
    if (o.kind === 'jacket') { for (const s of [-1, 1]) { const col = mk(new THREE.BoxGeometry(0.16, 0.12, 0.04), M(o.main), 0.006, body); col.position.set(s * 0.1, 0.44, 0.2); col.rotation.set(-0.4, 0, s * 0.5) } }
  }
  if (o.kind === 'apron') { const ap = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.75), M(0xffffff, { map: tex(256, 384, (g, w, h) => { g.fillStyle = '#f3f1ea'; g.fillRect(0, 0, w, h); g.fillStyle = '#c9a36a'; g.font = '900 34px Arial'; g.textAlign = 'center'; g.fillText(o.text, w / 2, 150); g.strokeStyle = '#c9a36a'; g.lineWidth = 6; g.beginPath(); g.arc(w / 2, 230, 34, 0, 7); g.stroke() }) })); ap.position.set(0, -0.18, 0.34); body.add(ap);
    for (const s of [-1, 1]) { const st = mk(new THREE.BoxGeometry(0.03, 0.32, 0.02), M(0xf3f1ea), 0.004, body); st.position.set(s * 0.16, 0.32, 0.27); st.rotation.x = -0.25 } }
  if (o.kind === 'tee' && o.print) { const pr = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.42), new THREE.MeshBasicMaterial({ transparent: true, map: tex(256, 256, (g, w, h) => { g.translate(w / 2, h / 2 - 10); g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 3; for (let k = 0; k < 14; k++) { const a = k / 14 * Math.PI * 2; g.beginPath(); g.moveTo(Math.cos(a) * 60, Math.sin(a) * 40); g.lineTo(Math.cos(a) * 100, Math.sin(a) * 68); g.stroke() }
      g.beginPath(); g.moveTo(-74, 0); g.quadraticCurveTo(0, -50, 74, -5); g.quadraticCurveTo(0, 38, -74, 0); g.fillStyle = '#fff'; g.fill(); g.lineWidth = 6; g.strokeStyle = '#111'; g.stroke(); g.beginPath(); g.arc(5, -4, 24, 0, 7); g.fillStyle = '#e8173a'; g.fill(); g.beginPath(); g.arc(5, -4, 11, 0, 7); g.fillStyle = '#111'; g.fill();
      g.font = 'italic 900 30px Arial'; g.textAlign = 'center'; g.lineWidth = 6; g.strokeStyle = '#e8173a'; g.strokeText('BOBO-SAN', 0, 90); g.fillStyle = '#ffd60a'; g.fillText('BOBO-SAN', 0, 90) }) })); pr.position.set(0, 0.02, 0.335); body.add(pr) }
  if (o.kind === 'blouse' && o.scarf) { const sc = mk(new THREE.TorusGeometry(0.12, 0.035, 10, 24), M(o.scarf), 0.006, body); sc.position.set(0, 0.47, 0.06); sc.rotation.x = Math.PI / 2 - 0.3; const kn = mk(new THREE.ConeGeometry(0.05, 0.16, 6), M(o.scarf), 0.006, body); kn.position.set(0.02, 0.36, 0.2); kn.rotation.z = Math.PI }
  if (o.kind === 'cardigan') { for (const y of [0.2, 0.0, -0.2]) { const b = mk(sph(0.02, 10, 8), M(0xe8e2d6), 0.004, body); b.position.set(0.06, y, 0.32) } const col = mk(new THREE.TorusGeometry(0.1, 0.03, 8, 20, Math.PI), M(o.under), 0.005, body); col.position.set(0, 0.47, 0.1); col.rotation.set(Math.PI / 2 - 0.2, 0, Math.PI) }
  if (P.chain) { for (let k = 0; k < 14; k++) { const u = k / 13, x = (u - 0.5) * 0.3, y = 0.46 - Math.sin(u * Math.PI) * 0.24; const l = mk(new THREE.TorusGeometry(0.017, 0.007, 6, 12), M(k % 2 ? 0xf6d36a : 0xd9a92e), 0, body); l.position.set(x, y, 0.27 - Math.abs(u - 0.5) * 0.1); l.rotation.y = k % 2 ? Math.PI / 2 : 0 }
    const pd = mk(new THREE.BoxGeometry(0.06, 0.08, 0.015), M(0xf4cd55), 0.006, body); pd.position.set(0, 0.17, 0.29) }
  if (P.necklace) { const nl = mk(new THREE.TorusGeometry(0.13, 0.006, 6, 30, Math.PI), M(0xe2b53e), 0, body); nl.position.set(0, 0.47, 0.1); nl.rotation.set(Math.PI / 2 - 0.25, 0, Math.PI); const cr = mk(new THREE.OctahedronGeometry(0.035), M(0x9fe6ff, { transparent: true, opacity: 0.9 }), 0.005, body); cr.position.set(0, 0.33, 0.24); cr.scale.y = 1.6 }
  mk(new THREE.CylinderGeometry(0.07, 0.085, 0.2, 20), M(skinD), 0.008, neck).position.y = 0.04;

  // head
  const skull = mk(sph(0.2), M(C.skin), 0.008, head); skull.scale.set(...P.face); const F0 = P.face[0];
  const fz = 0.2 * P.face[2];
  for (const s of [-1, 1]) { const e = mk(sph(0.045, 16, 12), M(skinD), 0.006, head); e.position.set(s * 0.19 * P.face[0], 0.0, -0.01); e.scale.set(0.5, 1, 0.8) }
  const nose = mk(sph(0.032, 20, 16), M(skinD), 0.005, head); nose.position.set(0, -0.025, fz - 0.004); nose.scale.set(0.85, 1.05, 0.9);
  if (P.freckles) for (let k = 0; k < 14; k++) { const f = new THREE.Mesh(new THREE.CircleGeometry(0.0035, 6), new THREE.MeshBasicMaterial({ color: 0xc68a68 })); const sx = (k % 2 ? 1 : -1), a = (k >> 1) * 0.5; f.position.set(sx * (0.07 + Math.cos(a) * 0.04) * F0, -0.02 + Math.sin(a * 1.7) * 0.03, fz - 0.035); head.add(f) }
  for (const s of [-1, 1]) { const c = new THREE.Mesh(sph(0.032 * (P.cheeks || 1), 16, 12), M(0xf0a090, { transparent: true, opacity: 0.28, depthWrite: false })); c.position.set(s * 0.115 * P.face[0], -0.045, fz - 0.05); c.scale.set(1, 0.6, 0.25); head.add(c) }
  if (false && P.stubble) { const st = new THREE.Mesh(new THREE.SphereGeometry(0.203, 32, 16, Math.PI / 2 - 1.0, 2.0, Math.PI * 0.6, Math.PI * 0.32), new THREE.MeshToonMaterial({ color: P.stubble, gradientMap: grad(), transparent: true, opacity: 0.4, depthWrite: false })); st.scale.set(...P.face); head.add(st) }
  if (P.beard) { const bd = new THREE.Mesh(new THREE.SphereGeometry(0.212, 32, 16, Math.PI / 2 - 1.35, 2.7, Math.PI * 0.55, Math.PI * 0.4), M(P.beard)); bd.scale.set(...P.face); head.add(bd) }
  if (P.wrinkles) { for (const y of [0.15, 0.13]) { const w = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.003, 4, 20, Math.PI * 0.6), new THREE.MeshBasicMaterial({ color: 0xc08a6a })); w.position.set(0, y, fz - 0.03); w.rotation.z = Math.PI * 0.2; head.add(w) } }
  // eyes
  const eyes = [];
  for (const s of [-1, 1]) {
    const g = new THREE.Group(); g.position.set(s * 0.083 * P.face[0], 0.045, fz - 0.04); g.scale.setScalar(1.3); head.add(g);
    mk(sph(0.033, 20, 16), M(0xffffff), 0.004, g);
    const iris = new THREE.Group(); g.add(iris);
    const ir = new THREE.Mesh(new THREE.CircleGeometry(0.019, 24), new THREE.MeshBasicMaterial({ color: P.eye })); ir.position.z = 0.032; iris.add(ir);
    const pu = new THREE.Mesh(new THREE.CircleGeometry(P.myopic ? 0.007 : 0.01, 20), new THREE.MeshBasicMaterial({ color: 0x120a06 })); pu.position.z = 0.0325; iris.add(pu);
    const hl = new THREE.Mesh(new THREE.CircleGeometry(0.005, 12), new THREE.MeshBasicMaterial({ color: 0xffffff })); hl.position.set(0.006, 0.007, 0.033); iris.add(hl);
    const lid = mk(new THREE.SphereGeometry(0.036, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), M(C.skin, { side: THREE.DoubleSide }), 0, g);
    const low = P.myopic ? mk(new THREE.SphereGeometry(0.036, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), M(C.skin, { side: THREE.DoubleSide }), 0, g) : null; if (low) low.rotation.x = Math.PI + 0.9;
    if (P.lashes) { const la = new THREE.Mesh(new THREE.TorusGeometry(0.034, 0.004, 4, 16, Math.PI), new THREE.MeshBasicMaterial({ color: 0x1a1010 })); la.position.z = 0.01; g.add(la) }
    const brow = mk(cap(P.thickBrow ? 0.016 : 0.011, 0.065), M(P.brow), 0.003, head); brow.rotation.z = Math.PI / 2; brow.position.set(s * 0.085 * P.face[0], 0.118, fz - 0.03);
    eyes.push({ g, iris, lid, brow, s, wall: P.wall ? (s < 0 ? -P.wall : 0) : 0 });
  }
  // mouth
  const jaw = new THREE.Group(); jaw.position.set(0, -0.1, 0); head.add(jaw);
  const mouth = new THREE.Mesh(sph(0.035, 20, 12), new THREE.MeshBasicMaterial({ color: 0x4a1612 })); mouth.position.set(0, 0, fz - 0.03); mouth.scale.set(1, 0.15, 0.4); jaw.add(mouth);
  const teeth = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.01, 0.01), new THREE.MeshBasicMaterial({ color: 0xfbfbf6 })); teeth.position.set(0, 0.008, fz - 0.016); jaw.add(teeth);
  const lip = new THREE.Mesh(new THREE.TorusGeometry(0.03, 0.006, 6, 24), new THREE.MeshBasicMaterial({ color: P.lips || 0xb06a5a })); lip.position.set(0, 0, fz - 0.025); jaw.add(lip);
  let mus = null; if (P.mustache) { mus = new THREE.Group(); mus.position.set(0, -0.065, fz - 0.005); head.add(mus); for (const s of [-1, 1]) { const m = mk(cap(0.016, 0.05), M(P.mustache), 0.004, mus); m.rotation.z = s * (Math.PI / 2 - 0.3); m.position.x = s * 0.032 } }
  // glasses
  if (P.glasses) { const gl = new THREE.Group(); gl.position.set(0, 0.05, fz); head.add(gl); const col = P.glasses === 'round-gold' ? 0xc9a24a : 0x1a1a1a;
    for (const s of [-1, 1]) { const r = new THREE.Mesh(P.glasses === 'rect' ? new THREE.TorusGeometry(0.045, 0.006, 4, 4) : new THREE.TorusGeometry(0.045, 0.005, 8, 32), M(col)); if (P.glasses === 'rect') r.rotation.z = Math.PI / 4; r.scale.x = P.glasses === 'rect' ? 1.25 : 1; r.position.x = s * 0.072 * P.face[0]; gl.add(r);
      const tm = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.2, 6), M(col)); tm.rotation.x = Math.PI / 2; tm.position.set(s * 0.125 * P.face[0], 0, -0.1); gl.add(tm) }
    const br = new THREE.Mesh(new THREE.TorusGeometry(0.018, 0.005, 6, 12, Math.PI), M(col)); gl.add(br) }
  if (P.earrings) for (const s of [-1, 1]) { const e = mk(new THREE.TorusGeometry(0.025, 0.005, 6, 20), M(P.earrings), 0, head); e.position.set(s * 0.2 * P.face[0], -0.07, 0.01); e.rotation.y = Math.PI / 2 }
  // hair
  const H = P.hair, hm = M(H.color), F = P.face;
  const top = mk(new THREE.SphereGeometry(0.215, 32, 16, 0, Math.PI * 2, 0, Math.PI * (H.style === 'short' ? 0.27 : 0.31)), hm, 0.008, head);
  // hair goes lower at the back and sides than on the forehead
  const back = mk(new THREE.SphereGeometry(0.214, 32, 16, Math.PI * 0.55, Math.PI * 0.9 + 0.0, 0, Math.PI * 0.55), hm, 0.006, head); back.scale.set(F[0] * 1.02, F[1], F[2] * 1.03); back.rotation.y = Math.PI * 0.5 + Math.PI * 0.05; top.scale.set(F[0] * 1.02, F[1] * 1.0, F[2] * 1.04); top.position.y = 0.01;
  if (H.style === 'mop') { for (let k = 0; k < 9; k++) { const a = -0.75 + k * 0.19, f = mk(new THREE.ConeGeometry(0.04, 0.13, 6), hm, 0.004, head); f.position.set(Math.sin(a) * 0.2 * F[0], 0.135 - Math.abs(a) * 0.04 + (k % 2) * 0.012, Math.cos(a) * 0.205 * F[2]); f.rotation.set(Math.PI + 0.35, 0, -a * 0.5 - 0.35) }
    for (const s of [-1, 1]) { const t = mk(sph(0.05, 14, 10), hm, 0.005, head); t.position.set(s * 0.2 * F[0], 0.1, -0.05); t.scale.set(0.5, 0.9, 1) } }
  if (H.style === 'curtain') {
    for (const s of [-1, 1]) {
      const c = mk(new THREE.SphereGeometry(0.222, 28, 16, s > 0 ? Math.PI * 0.5 + 0.04 : Math.PI * 0.5 - 0.04 - Math.PI * 0.94, Math.PI * 0.94, 0, Math.PI * (H.bob ? 0.37 : 0.36)), hm, 0.006, head); c.scale.set(F[0] * 1.02, F[1] * 1.02, F[2] * 1.05);
      const d = mk(sph(0.07, 18, 14), hm, 0.006, head); d.position.set(s * 0.19 * F[0], 0.0, 0.02); d.scale.set(0.55, 1.5, 1.0);
      if (H.bob) continue;
      const f = mk(sph(0.06, 18, 14), hm, 0.005, head); f.position.set(s * 0.085 * F[0], 0.14, 0.165 * F[2]); f.scale.set(1.45, 0.45, 0.55); f.rotation.z = s * 0.22;
    }
    if (H.bob) { // chin-length bob: fuller back + drapes down to the jaw, clean middle part
      const bk = mk(sph(0.215, 26, 18), hm, 0.007, head); bk.position.set(0, -0.03, -0.06); bk.scale.set(F[0] * 1.12, 0.95, 0.85);
      for (const s of [-1, 1]) { const dr = mk(sph(0.075, 20, 16), hm, 0.006, head); dr.position.set(s * 0.185 * F[0], -0.075, 0.03); dr.scale.set(0.55, 1.6, 1.05); const tip = mk(sph(0.05, 16, 12), hm, 0.005, head); tip.position.set(s * 0.17 * F[0], -0.17, 0.06); tip.scale.set(0.8, 0.55, 0.9) }
    } else
    for (let k = 0; k < 3; k++) { const st = mk(cap(0.004, 0.035), hm, 0, head); st.position.set((k - 1) * 0.06, 0.225 * F[1], 0.03); st.rotation.set(0.5, 0, (k - 1) * 0.6) } }
  if (H.style === 'long' || H.style === 'bob') { const bk = mk(sph(0.21, 24, 16), hm, 0.008, head); bk.position.set(0, H.style === 'long' ? -0.15 : -0.04, -0.07); bk.scale.set(F[0] * 1.15, H.style === 'long' ? 1.6 : 1.05, 0.8);
    for (const s of [-1, 1]) { const sd = mk(cap(0.06, H.style === 'long' ? 0.32 : 0.12), hm, 0.006, head); sd.position.set(s * 0.19 * F[0], H.style === 'long' ? -0.12 : -0.03, 0.02) } }
  if (H.style === 'bun') { const bn = mk(sph(0.08, 20, 14), hm, 0.006, head); bn.position.set(0, 0.25 * F[1], -0.03) }
  if (P.bandana) { const bd = mk(new THREE.SphereGeometry(0.222, 32, 16, 0, Math.PI * 2, 0, Math.PI * 0.3), M(0xffffff, { map: tex(256, 128, (g, w, h) => { g.fillStyle = '#22356b'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(255,255,255,.75)'; for (let k = 0; k < 60; k++) { g.beginPath(); g.arc((k * 41) % w, (k * 23) % h, 2 + (k % 3), 0, 7); g.fill() } }) }), 0.008, head); bd.scale.set(F[0] * 1.03, F[1] * 1.0, F[2] * 1.05); bd.position.set(0, 0.03, -0.035); bd.rotation.x = -0.38;
    const kn = mk(sph(0.04, 14, 10), M(P.bandana), 0.005, head); kn.position.set(-0.2 * F[0], 0.14, -0.08);
    for (const a of [0.4, -0.2]) { const tl = mk(new THREE.ConeGeometry(0.03, 0.14, 4), M(P.bandana), 0.004, head); tl.position.set(-0.24 * F[0], 0.08, -0.1); tl.rotation.set(0, 0, Math.PI + a); tl.scale.z = 0.3 } }
  if (P.headband) { const hb = mk(new THREE.TorusGeometry(0.205, 0.018, 8, 40), M(P.headband), 0.004, head); hb.scale.set(F[0], 1, F[2]); hb.rotation.x = Math.PI / 2 - 0.3; hb.position.y = 0.12; const gem = mk(sph(0.02, 12, 8), M(0xffd36a), 0.003, head); gem.position.set(0, 0.17, 0.2 * F[2]) }
  if (P.capBall) { const cb = mk(new THREE.SphereGeometry(0.225, 32, 16, 0, Math.PI * 2, 0, Math.PI * 0.45), M(P.capBall), 0.008, head); cb.scale.set(F[0], F[1], F[2]); cb.position.y = 0.03;
    const vis = mk(new THREE.CylinderGeometry(0.15, 0.15, 0.015, 24, 1, false, -Math.PI / 2 - 0.8, 1.6), M(P.capBall), 0.005, head); vis.position.set(0, 0.11, 0.1); vis.scale.z = 1.3 }

  // arms
  const sleeveUp = o.kind === 'tee' ? o.main : (o.kind === 'apron' ? o.main : o.main), sleeveLow = o.kind === 'tee' ? C.skin : sleeveUp;
  const arms = [];
  for (const s of [-1, 1]) {
    const sh = new THREE.Group(); sh.position.set(s * 0.4 * WX, 0.32, 0); body.add(sh);
    mk(cap(0.08, 0.26), M(o.kind === 'robe' ? 0x6f33a8 : sleeveUp), 0.01, sh).position.y = -0.17;
    const el = new THREE.Group(); el.position.y = -0.34; sh.add(el);
    mk(cap(0.07, 0.22), M(o.kind === 'robe' ? 0x6f33a8 : sleeveLow), 0.01, el).position.y = -0.14;
    const wr = new THREE.Group(); wr.position.y = -0.3; el.add(wr);
    const palm = mk(sph(0.06, 18, 14), M(C.skin), 0.006, wr); palm.position.y = -0.05; palm.scale.set(1, 1.1, 0.6);
    const fingers = []; for (let f = 0; f < 4; f++) { const fg = new THREE.Group(); fg.position.set((f - 1.5) * 0.026, -0.1, 0); wr.add(fg); mk(cap(0.013, 0.045), M(C.skin), 0.004, fg).position.y = -0.03; fingers.push(fg) }
    const th = new THREE.Group(); th.position.set(-s * 0.045, -0.05, 0.02); wr.add(th); mk(cap(0.014, 0.035), M(C.skin), 0.004, th).position.y = -0.022; th.rotation.z = s * 0.9;
    let mic = null; if (P.mic && s > 0) { mic = new THREE.Group(); mic.position.set(0, -0.08, 0.06); mic.scale.setScalar(1.3); wr.add(mic); mk(new THREE.CylinderGeometry(0.018, 0.014, 0.2, 12), M(0x22252c), 0.004, mic).position.y = 0.05;
      const flag = mk(new THREE.BoxGeometry(0.07, 0.05, 0.07), M(0xe8173a), 0.004, mic); flag.position.y = 0.13; const ball = mk(sph(0.04, 16, 12), M(0x2d3038), 0.005, mic); ball.position.y = 0.19 }
    arms.push({ s, sh, el, wr, fingers, th, mic });
  }
  const POSE3 = { rest: [-0.5, 0.25, -1.3, 'fist'], explainR: [-0.9, 0.5, -1.5, 'open'], explainL: [-0.9, 0.5, -1.5, 'open'], both: [-0.8, 0.75, -1.4, 'open'], point: [-1.4, 0.35, -1.9, 'point'], count: [-1.2, 0.4, -1.6, 'count'], you: [-1.0, 0.1, -0.9, 'point'], side: [-1.0, 0.8, -0.6, 'point'] };
  const pick = (a, n) => { const ok = (n === 'explainR' || n === 'point' || n === 'count' || n === 'you') ? a.s > 0 : n === 'explainL' || n === 'side' ? a.s < 0 : n === 'both'; return ok ? POSE3[n] : POSE3.rest };
  root.userData.update = S => {
    const t = S.t; body.rotation.z = S.lean * 0.6; neck.rotation.set(S.nod * 0.004, S.turn * 0.45, S.tilt);
    for (const e of eyes) { e.iris.rotation.set(-S.gy * 0.3, (S.gx + e.wall) * 0.45, 0); const close = Math.min(1, S.blink + (P.sleepy || 0) + (S.squint || 0) * 0.25); e.lid.rotation.x = lerp(-1.9, -0.05, close);
      const raise = e.s < 0 ? S.brL : S.brR, inner = (S.frown || 0) - (S.worry || 0); e.brow.position.y = 0.115 + raise * 0.018 - (P.sleepy || 0) * 0.012; e.brow.rotation.z = Math.PI / 2 + e.s * inner * 0.25 }
    const v = { X: [1, 0], M: [0.9, 0], A: [1.1, 1], E: [1.25, 0.55], I: [1.1, 0.4], O: [0.75, 0.9], U: [0.55, 0.6], F: [1, 0.25], L: [1, 0.6], S: [1.15, 0.3] }[S.vis] || [1, 0], op = v[1] * S.open;
    jaw.position.y = -0.1 - op * 0.025; mouth.scale.set(v[0] * (1 + S.smile * 0.25), 0.12 + op * 0.9, 0.4); lip.scale.set(v[0] * (1 + S.smile * 0.25), 0.2 + op * 0.9, 1); teeth.visible = op > 0.15 && S.vis !== 'O' && S.vis !== 'U';
    if (mus) mus.position.y = -0.065 + op * 0.005;
    const A = S.arms;
    for (const a of arms) {
      if (a.mic) { a.sh.rotation.set(-1.3 + Math.sin(t * 2.3) * 0.03, 0, a.s * 0.05); a.el.rotation.x = -2.25; a.wr.rotation.set(0.5, 0, 0); a.fingers.forEach(f => f.rotation.x = 2.2); a.th.rotation.x = 1.2; continue }
      const p0 = pick(a, A.from), p1 = pick(a, A.to), k = A.k, jig = Math.sin(t * 3 + a.s) * 0.06 * S.talk;
      a.sh.rotation.x = lerp(p0[0], p1[0], k) + jig; a.sh.rotation.z = a.s * lerp(p0[1], p1[1], k); a.el.rotation.x = lerp(p0[2], p1[2], k) - jig;
      const pose = k > 0.5 ? p1[3] : p0[3]; a.wr.rotation.set(pose === 'open' ? -0.4 : 0, 0, 0);
      a.fingers.forEach((f, i) => { const up = pose === 'open' || (pose === 'point' && i === (a.s > 0 ? 0 : 3)) || (pose === 'count' && i < (A.n || 3)); f.rotation.x = up ? 0 : 2.2; f.rotation.z = pose === 'open' ? (i - 1.5) * 0.15 : 0 });
      a.th.rotation.x = pose === 'open' ? 0 : 1.2;
    }
  };
  return root;
}
export function buildChar(name) { return name === 'mosu' ? buildMosu() : buildPerson(name) }
