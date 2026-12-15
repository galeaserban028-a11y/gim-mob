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
    point: [-1.4, 0.35, -1.9, 'point'], count: [-1.2, 0.4, -1.6, 'count'], you: [-1.0, 0.1, -0.9, 'point'], side: [-0.6, 1.2, -0.4, 'point']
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
