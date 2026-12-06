/* ============ Arhitectură — nivel profesional (extensie) ============
   1) Plan mobilat (ca la planurile de vânzare): mobilier pus automat în fiecare cameră, în 2D și 3D.
   2) Acoperiș în 3D: în 2 ape sau terasă, cu culoare.
   3) Estimare cost construcție (la roșu / la gri / la cheie), cu prețuri pe m² modificabile. */
const ACOST_DEF = {rosu: 1900, gri: 3000, cheie: 4000};

/* mobilier pentru o cameră din plan, în coordonatele camerei (mm) */
function aFurnish(r) {
 const keep = typeof IS !== 'undefined' ? IS : null;
 try {
  if (typeof IS === 'undefined' || !IS) IS = {style: 'scand', rooms: []};
  const R = {W: r.w, L: r.l, H: AS.H, items: [], open: aRoomOps(r), kind: {liv: 'living', dor: 'dormitor', bir: 'birou'}[r.ty] || ''};
  const A = (t, p) => { if (!IT[t]) return; const it = iItem(t, p); iClamp(it, R); R.items.push(it); return it; };
  if (R.kind) iFurnish(R);
  else if (r.ty === 'baie') {
   if (r.w >= 1700) A('tub', {x: 850, z: 375}); else A('shower', {x: 450, z: 450});
   A('wc', {x: Math.min(r.w - 250, r.w >= 1700 ? 1950 : 1150), z: 270}); A('basin', {x: r.w - 420, z: r.l - 230, r: 180});
   if (r.w * r.l > 5.5e6) A('washer', {x: 330, z: r.l - 330, r: 180});
  } else if (r.ty === 'buc') {
   const run = Math.min(r.w - 700, 2400); A('fridge', {x: 350, z: 340});
   if (run > 1200) { A('sideboard', {x: 700 + (run - 600) / 2, z: 300, w: run - 600, d: 600, h: 900}); A('stove', {x: 700 + run - 300, z: 300}); }
   if (r.l > 2600) { A('dtable', {x: r.w / 2, z: r.l - 900, w: 1200, d: 800}); A('chair', {x: r.w / 2 - 300, z: r.l - 380, r: 180}); A('chair', {x: r.w / 2 + 300, z: r.l - 380, r: 180}); }
  } else if (r.ty === 'hol') { if (r.w >= 1500) { A('console', {x: r.w / 2, z: 180}); A('rmirror', {x: r.w / 2, z: 20}); } }
  else if (r.ty === 'dres') A('wardrobe', {x: r.w / 2, z: 300, w: Math.min(r.w - 100, 2400)});
  else if (r.ty === 'bal') { A('chair', {x: 600, z: r.l / 2, r: 90}); A('sidet', {x: 1100, z: r.l / 2}); A('chair', {x: 1600, z: r.l / 2, r: -90}); A('plant', {x: r.w - 350, z: 350}); }
  try { iAvoidDoors(R); } catch (e) {}
  R.items.forEach(i => iClamp(i, R));
  return R.items;
 } catch (e) { return []; }
 finally { if (keep !== null || typeof IS !== 'undefined') IS = keep; }
}

/* ---------- 2D: simbolurile mobilierului peste plan ---------- */
{ const _aDraw = aDraw;
  aDraw = function (cv, light) {
   const r0 = _aDraw.apply(this, arguments);
   if (!AS || !AS.furn || !AS.rooms.length) return r0;
   try {
    const dpr = cv._dpr || 1, x = cv.getContext('2d'); x.setTransform(dpr, 0, 0, dpr, 0, 0); const Wc = cv.width / dpr, Hc = cv.height / dpr;
    const minX = Math.min(...AS.rooms.map(r => r.x)) - AS.ext, minY = Math.min(...AS.rooms.map(r => r.y)) - AS.ext, maxX = Math.max(...AS.rooms.map(r => r.x + r.w)) + AS.ext, maxY = Math.max(...AS.rooms.map(r => r.y + r.l)) + AS.ext;
    const pad = Math.max(60, Math.min(90, Wc * .08)), k = Math.min((Wc - 2 * pad) / (maxX - minX), (Hc - 2 * pad) / (maxY - minY)), ox = (Wc - (maxX - minX) * k) / 2 - minX * k, oy = (Hc - (maxY - minY) * k) / 2 - minY * k;
    for (const r of AS.rooms) for (const it of aFurnish(r)) {
     if (IT[it.t].ceil) continue;
     const c = iCorners(it).map(([a, b]) => [ox + (r.x + a) * k, oy + (r.y + b) * k]);
     x.beginPath(); c.forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b)); x.closePath();
     x.fillStyle = light ? 'rgba(120,110,95,.16)' : 'rgba(240,225,190,.13)'; x.fill();
     x.strokeStyle = light ? 'rgba(60,55,45,.75)' : 'rgba(240,225,190,.55)'; x.lineWidth = 1; x.stroke();
     if (it.t === 'bed' || it.t === 'bed1') { const f = c[0], g2 = c[1], h = c[2], j = c[3]; x.beginPath(); x.moveTo(f[0] + (j[0] - f[0]) * .22, f[1] + (j[1] - f[1]) * .22); x.lineTo(g2[0] + (h[0] - g2[0]) * .22, g2[1] + (h[1] - g2[1]) * .22); x.stroke(); }
    }
   } catch (e) {}
   return r0;
  }; }

/* ---------- 3D: mobilier + acoperiș ---------- */
{ const _a3 = a3Build;
  a3Build = function () {
   const out = _a3.apply(this, arguments);
   if (!A3 || !AS || !AS.rooms.length) return out;
   try {
    const g = A3.group, M = v => v / 1000;
    if (AS.furn) for (const r of AS.rooms) { const R = {W: r.w, L: r.l, H: AS.H};
     for (const it of aFurnish(r)) { const ig = new THREE.Group(); iMesh(ig, it, R); ig.position.set(M(r.x + it.x), IT[it.t].ceil ? M(AS.H - (typeof iDrop === 'function' ? iDrop(it) : 400)) : M(r.y ? 0 : 0) + M(it.e || 0), M(r.y + it.z)); ig.rotation.y = it.r * Math.PI / 180; g.add(ig); } }
    if (AS.roof && AS.roof !== 'none') {
     const x0 = M(Math.min(...AS.rooms.map(r => r.x)) - AS.ext), x1 = M(Math.max(...AS.rooms.map(r => r.x + r.w)) + AS.ext), z0 = M(Math.min(...AS.rooms.map(r => r.y)) - AS.ext), z1 = M(Math.max(...AS.rooms.map(r => r.y + r.l)) + AS.ext);
     const H = M(AS.H), ov = .45, rc = stMat(AS.roofC || '#8c3b2a', {roughness: .75, side: THREE.DoubleSide});
     stBox(g, x1 - x0, .25, z1 - z0, (x0 + x1) / 2, H + .125, (z0 + z1) / 2, stMat('#d9d4cb'));
     if (AS.roof === 'flat') stBox(g, x1 - x0 + .2, .12, z1 - z0 + .2, (x0 + x1) / 2, H + .31, (z0 + z1) / 2, stMat('#6f7377', {roughness: .9}));
     else {
      const alongX = (x1 - x0) >= (z1 - z0), span = alongX ? z1 - z0 : x1 - x0, len = (alongX ? x1 - x0 : z1 - z0) + 2 * ov, rise = Math.tan(30 * Math.PI / 180) * (span / 2 + ov), y0 = H + .25;
      const half = Math.hypot(span / 2 + ov, rise);
      for (const s of [-1, 1]) {
       const p = new THREE.Mesh(new THREE.BoxGeometry(alongX ? len : .06, .06, alongX ? half : len), rc);
       const ang = Math.atan2(rise, span / 2 + ov);
       if (alongX) { p.geometry = new THREE.BoxGeometry(len, .06, half); p.rotation.x = s * ang; p.position.set((x0 + x1) / 2, y0 + rise / 2, (z0 + z1) / 2 + s * (span / 2 + ov) / 2); }
       else { p.geometry = new THREE.BoxGeometry(half, .06, len); p.rotation.z = -s * ang; p.position.set((x0 + x1) / 2 + s * (span / 2 + ov) / 2, y0 + rise / 2, (z0 + z1) / 2); }
       p.castShadow = true; g.add(p);
      }
      const sh = new THREE.Shape(); sh.moveTo(-span / 2, 0); sh.lineTo(span / 2, 0); sh.lineTo(0, rise * span / (span + 2 * ov)); sh.closePath();
      for (const s of [-1, 1]) { const gm = new THREE.Mesh(new THREE.ShapeGeometry(sh), stMat('#efeae1', {side: THREE.DoubleSide}));
       if (alongX) { gm.rotation.y = Math.PI / 2; gm.position.set(s > 0 ? x1 - .01 : x0 + .01, y0, (z0 + z1) / 2); } else gm.position.set((x0 + x1) / 2, y0, s > 0 ? z1 - .01 : z0 + .01);
       g.add(gm); }
     }
    }
    A3.req();
   } catch (e) {}
   return out;
  }; }

/* ---------- panou: plan mobilat, acoperiș, cost construcție ---------- */
{ const _aSide = aSide;
  aSide = function () {
   const r0 = _aSide.apply(this, arguments);
   try {
    const el = $('#aSide'); if (!el || !AS) return r0;
    AS.cost = Object.assign({}, ACOST_DEF, AS.cost || {});
    const S0 = aStats(), b = S0.built, f = n => fmtN(Math.round(n / 100) * 100, 0);
    const box = document.createElement('div');
    box.innerHTML = `<div class="sth">${WL('Prezentare', 'Presentation')}</div>
     <div class="ckbtns" style="flex-wrap:wrap"><button class="ckb${AS.furn ? ' on' : ''}" id="aFurn">🛋️ ${WL('Plan mobilat', 'Furnished plan')}</button></div>
     <label class="pf"><span>${WL('Acoperiș (în 3D)', 'Roof (3D)')}</span><div style="display:flex;gap:6px"><select class="inp" id="aRoof">
      <option value="none"${!AS.roof || AS.roof === 'none' ? ' selected' : ''}>${WL('Fără (vezi interiorul)', 'None (see inside)')}</option>
      <option value="two"${AS.roof === 'two' ? ' selected' : ''}>${WL('În două ape', 'Gable')}</option>
      <option value="flat"${AS.roof === 'flat' ? ' selected' : ''}>${WL('Terasă (plat)', 'Flat')}</option></select>
      <input type="color" class="inp" id="aRoofC" value="${AS.roofC || '#8c3b2a'}" style="width:56px;padding:2px"></div></label>
     <div class="sth">${WL('Estimare cost construcție', 'Construction cost estimate')}</div>
     <div class="stgrid" id="aCost">${stNum('rosu', WL('La roșu (lei/m²)', 'Shell (RON/m²)'), AS.cost.rosu)}${stNum('gri', WL('La gri (lei/m²)', 'Grey (RON/m²)'), AS.cost.gri)}${stNum('cheie', WL('La cheie (lei/m²)', 'Turnkey (RON/m²)'), AS.cost.cheie)}</div>
     <div class="stkpi"><div><b>${f(b * AS.cost.rosu)} lei</b><small>${WL('la roșu', 'shell')}</small></div><div><b>${f(b * AS.cost.gri)} lei</b><small>${WL('la gri', 'grey')}</small></div>
     <div><b>${f(b * AS.cost.cheie)} lei</b><small>${WL('la cheie', 'turnkey')}</small></div><div><b>${fmtN(b, 1)} m²</b><small>${WL('construiți (bază de calcul)', 'built (basis)')}</small></div></div>
     <p style="margin:6px 0 0;color:var(--mut);font:400 11px/1.4 Inter,Arial">${WL('Orientativ, pe m² construit. Pune prețurile tale sau ale constructorului din zonă.', 'Indicative, per built m². Enter your own or a local builder\'s rates.')}</p>`;
    el.appendChild(box);
    $('#aFurn').onclick = () => { AS.furn = !AS.furn; aSave(); aRefresh(); };
    const rf = () => { AS.roof = $('#aRoof').value; AS.roofC = $('#aRoofC').value; aSave(); if (AV !== '3d') { AV = '3d'; LS.set('atelia.arhview', '3d'); aRender($('#stApp')); } else aRefresh(); };
    $('#aRoof').onchange = rf; $('#aRoofC').onchange = rf;
    stBindFields($('#aCost'), AS.cost, () => { for (const k of ['rosu', 'gri', 'cheie']) AS.cost[k] = stClamp(AS.cost[k], 0, 50000); aSave(); aSide(); }, ['rosu', 'gri', 'cheie']);
   } catch (e) {}
   return r0;
  }; }
