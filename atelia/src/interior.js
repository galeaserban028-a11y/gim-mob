/* ================== DOMENIUL 3: DESIGN INTERIOR (Atelia) ==================
   Camere cu pereți, ferestre și uși; mobilier și decor tras cu degetul pe plan;
   3D cu pereții din fața camerei ascunși automat; stiluri care recolorează tot;
   aranjare automată după tipul camerei; verificări de circulație; listă de cumpărături
   cu vopsea și pardoseală calculate; prezentare PDF pentru client. */
const IT = {
 sofa: {n: WL('Canapea 3 locuri', '3-seat sofa'), ic: '🛋️', c: 'liv', w: 2200, d: 950, h: 820, col: 'tex', p: 3200, wall: 1},
 sofa_l: {n: WL('Canapea colțar', 'Corner sofa'), ic: '🛋️', c: 'liv', w: 2800, d: 1750, h: 820, col: 'tex', p: 5400, wall: 1},
 armchair: {n: WL('Fotoliu', 'Armchair'), ic: '💺', c: 'liv', w: 850, d: 850, h: 800, col: 'tex2', p: 1400},
 coffee: {n: WL('Măsuță cafea', 'Coffee table'), ic: '◻️', c: 'liv', w: 1100, d: 600, h: 420, col: 'wood', p: 650},
 tv: {n: WL('Comodă TV + televizor', 'TV unit + TV'), ic: '📺', c: 'liv', w: 1800, d: 420, h: 480, col: 'wood', p: 1900, wall: 1},
 rug: {n: WL('Covor', 'Rug'), ic: '🟫', c: 'liv', w: 2000, d: 1400, h: 10, col: 'tex3', p: 700, flat: 1},
 shelfu: {n: WL('Bibliotecă', 'Bookcase'), ic: '📚', c: 'liv', w: 900, d: 350, h: 2000, col: 'wood', p: 1100, wall: 1},
 floorlamp: {n: WL('Lampă de podea', 'Floor lamp'), ic: '🪔', c: 'liv', w: 400, d: 400, h: 1650, col: 'metal', p: 450},
 bed: {n: WL('Pat dublu 160×200', 'Double bed 160×200'), ic: '🛏️', c: 'bed', w: 1760, d: 2150, h: 1050, col: 'tex', p: 2900, wall: 1},
 bed1: {n: WL('Pat single 90×200', 'Single bed 90×200'), ic: '🛏️', c: 'bed', w: 1000, d: 2100, h: 900, col: 'tex', p: 1300, wall: 1},
 nightst: {n: WL('Noptieră', 'Nightstand'), ic: '🗄️', c: 'bed', w: 480, d: 400, h: 520, col: 'wood', p: 420, wall: 1},
 wardrobe: {n: WL('Dulap haine', 'Wardrobe'), ic: '🚪', c: 'bed', w: 1800, d: 600, h: 2400, col: 'wood', p: 4200, wall: 1},
 dresser: {n: WL('Comodă', 'Dresser'), ic: '🗄️', c: 'bed', w: 1200, d: 450, h: 850, col: 'wood', p: 1300, wall: 1},
 mirror: {n: WL('Oglindă', 'Mirror'), ic: '🪞', c: 'bed', w: 700, d: 30, h: 1500, col: 'metal', p: 380, wall: 1, e: 300},
 dtable: {n: WL('Masă dining', 'Dining table'), ic: '🍽️', c: 'din', w: 1800, d: 900, h: 750, col: 'wood', p: 2100},
 chair: {n: WL('Scaun', 'Chair'), ic: '🪑', c: 'din', w: 460, d: 520, h: 820, col: 'tex2', p: 380},
 desk: {n: WL('Birou', 'Desk'), ic: '🖥️', c: 'din', w: 1400, d: 700, h: 750, col: 'wood', p: 1200, wall: 1},
 ochair: {n: WL('Scaun birou', 'Office chair'), ic: '🪑', c: 'din', w: 650, d: 650, h: 1150, col: 'tex2', p: 900},
 pendant: {n: WL('Lustră suspendată', 'Pendant light'), ic: '💡', c: 'din', w: 450, d: 450, h: 350, col: 'metal', p: 520, ceil: 1},
 plant: {n: WL('Plantă în ghiveci', 'Potted plant'), ic: '🪴', c: 'dec', w: 500, d: 500, h: 1300, col: 'pot', p: 260},
 curtain: {n: WL('Draperie', 'Curtains'), ic: '🎐', c: 'dec', w: 2400, d: 80, h: 2500, col: 'tex3', p: 600, wall: 1, flat2: 1},
 art: {n: WL('Tablou', 'Wall art'), ic: '🖼️', c: 'dec', w: 1000, d: 30, h: 700, col: 'art', p: 350, wall: 1, e: 1150},
 clight: {n: WL('Plafonieră', 'Ceiling light'), ic: '🔆', c: 'dec', w: 500, d: 500, h: 90, col: 'metal', p: 300, ceil: 1},
 pouf: {n: WL('Taburet / puf', 'Pouf'), ic: '🟤', c: 'dec', w: 500, d: 500, h: 420, col: 'tex2', p: 250}
};
const ICATS = {liv: WL('Living', 'Living'), bed: WL('Dormitor', 'Bedroom'), din: WL('Dining & birou', 'Dining & office'), dec: WL('Decor & lumini', 'Decor & lighting')};
const STYLES = {
 scand: {n: WL('Scandinav', 'Scandinavian'), wall: '#eeebe4', floor: 'wood', fc: '#d2b48c', tex: '#c9c5bc', tex2: '#8fa39a', tex3: '#e4dccd', wood: '#d9bf98', metal: '#2b2b2b', pot: '#e8e2d6', art: '#a7b8c0'},
 modern: {n: WL('Modern', 'Modern'), wall: '#e6e6e3', floor: 'tilebig', fc: '#cfccc6', tex: '#5b5f66', tex2: '#2f3640', tex3: '#9aa0a6', wood: '#3a3530', metal: '#1c1c1c', pot: '#2b2b2b', art: '#c9a55a'},
 indus: {n: WL('Industrial', 'Industrial'), wall: '#b9b3ab', floor: 'concrete', fc: '#8f8e8a', tex: '#6b4a34', tex2: '#3d3a36', tex3: '#7a6a5a', wood: '#5c4030', metal: '#151515', pot: '#4a4a48', art: '#c2643c'},
 japandi: {n: 'Japandi', wall: '#ece6db', floor: 'wood', fc: '#c4a27a', tex: '#d6cbb8', tex2: '#6e6a5e', tex3: '#cdbfa6', wood: '#8a6a4a', metal: '#2a2724', pot: '#b9ad9a', art: '#57534a'},
 clasic: {n: WL('Clasic elegant', 'Classic elegant'), wall: '#e9e1d0', floor: 'wood', fc: '#8b5e3c', tex: '#2f4a5a', tex2: '#8a2f3a', tex3: '#c8b27d', wood: '#5a3a24', metal: '#b08d48', pot: '#efe9dc', art: '#5b4a3a'},
 boho: {n: 'Boho', wall: '#efe4d3', floor: 'wood', fc: '#b07f52', tex: '#c98d5c', tex2: '#7d8b5a', tex3: '#d9a57a', wood: '#9b7048', metal: '#3b2f25', pot: '#c96f4a', art: '#d4a04c'}};
const FLOORS = {wood: {n: WL('Parchet / lemn', 'Wood / parquet'), p: 120}, tile: {n: WL('Gresie 30×30', 'Tiles 30×30'), p: 85}, tilebig: {n: WL('Gresie mare 60×60', 'Large tiles 60×60'), p: 110},
 concrete: {n: WL('Beton / microciment', 'Concrete / microcement'), p: 260}, carpet: {n: WL('Mochetă', 'Carpet'), p: 65}};
const WALLC = ['#f4f1ea', '#eeebe4', '#e6e6e3', '#ece6db', '#e9e1d0', '#d9d3c7', '#b9b3ab', '#c8d3cc', '#a9b8b0', '#c9d4de', '#2f3a45', '#d8c3a5', '#e3c9c0', '#7a8a6a', '#3b3b3b'];
const ROOMT = {living: WL('Living', 'Living room'), dormitor: WL('Dormitor', 'Bedroom'), dining: WL('Dining', 'Dining room'), birou: WL('Birou', 'Home office'), copil: WL('Cameră copil', 'Kids room')};
let IS = null, I3 = null, IV = '3d', ISel = null;
const iDef = () => ({name: WL('Design interior — proiect nou', 'Interior design — new project'), rooms: [], cur: 0, style: 'scand', fin: {paint: r2(48 * DEF_F()), cov: 10, coats: 2}});
const iRoom = () => IS.rooms[IS.cur] || IS.rooms[0];
function iNewRoom(kind = 'living') {
 const s = STYLES[IS.style] || STYLES.scand;
 return {id: nid(), name: ROOMT[kind] || ROOMT.living, kind, W: 4200, L: 3800, H: 2650, wall: s.wall, floor: s.floor, fc: s.fc, fp: r2(FLOORS[s.floor].p * DEF_F()), items: [],
  open: [{id: nid(), side: 'N', kind: 'win', off: 1400, w: 1400, h: 1450, sill: 850}, {id: nid(), side: 'S', kind: 'door', off: 400, w: 900, h: 2100, sill: 0}]};
}
function iLoad() { IS = stLoad('atelia.int', iDef); if (!IS.rooms.length) { IS.rooms.push(iNewRoom('living')); iAutoFurnish(IS.rooms[0]); } if (!IS.fin) IS.fin = iDef().fin; }
function iSave() { stSave('atelia.int', IS); }
function iItem(t, p = {}) { const d = IT[t], s = STYLES[IS.style] || STYLES.scand;
 return Object.assign({id: nid(), t, name: d.n, w: d.w, d: d.d, h: d.h, x: 0, z: 0, r: 0, e: d.e || 0, col: s[d.col] || '#999', p: r2(d.p * DEF_F()), link: ''}, p); }
/* geometrie */
function iFoot(it) { const a = it.r * Math.PI / 180, c = Math.abs(Math.cos(a)), s = Math.abs(Math.sin(a)); return {hw: (it.w * c + it.d * s) / 2, hd: (it.w * s + it.d * c) / 2}; }
function iCorners(it) { const a = it.r * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), hw = it.w / 2, hd = it.d / 2;
 return [[-hw, -hd], [hw, -hd], [hw, hd], [-hw, hd]].map(([lx, lz]) => [it.x + lx * c + lz * s, it.z - lx * s + lz * c]); }
function iClamp(it, R) { const f = iFoot(it); it.x = stClamp(it.x, f.hw, Math.max(f.hw, R.W - f.hw)); it.z = stClamp(it.z, f.hd, Math.max(f.hd, R.L - f.hd));
 const sn = 160; if (it.x - f.hw < sn) it.x = f.hw; if (R.W - it.x - f.hw < sn) it.x = R.W - f.hw; if (it.z - f.hd < sn) it.z = f.hd; if (R.L - it.z - f.hd < sn) it.z = R.L - f.hd; }
/* aranjare automată după tipul camerei */
function iAutoFurnish(R) { iFurnish(R); iAvoidDoors(R); R.items.forEach(i => iClamp(i, R)); }
function iFurnish(R) {
 const A = (t, p) => { const it = iItem(t, p); iClamp(it, R); R.items.push(it); return it; };
 R.items = []; const W = R.W, L = R.L;
 if (R.kind === 'dormitor' || R.kind === 'copil') {
  const single = R.kind === 'copil' || W < 3000; const bed = A(single ? 'bed1' : 'bed', {x: W / 2, z: 0});
  bed.z = bed.d / 2; const bw = bed.w;
  if (W - bw > 1100) { A('nightst', {x: W / 2 - bw / 2 - 260, z: 200}); A('nightst', {x: W / 2 + bw / 2 + 260, z: 200}); }
  if (L - bed.d > 1500) A('wardrobe', {x: 300, z: L - 1250, r: 90, w: Math.min(2000, L - bed.d - 700)});
  if (W > 3200) A('dresser', {x: W - 225, z: L / 2 + 300, r: -90});
  A('rug', {x: W / 2, z: bed.d * 0.75, w: Math.min(2400, W - 600), d: 1600});
  A('clight', {x: W / 2, z: L / 2}); A('plant', {x: W - 300, z: L - 300});
  if (R.kind === 'copil' && W > 2800) { A('desk', {x: W - 350, z: L - 900, r: -90, w: 1200}); A('ochair', {x: W - 950, z: L - 900, r: 90}); }
 } else if (R.kind === 'dining') {
  const tw = Math.min(2200, Math.max(1200, W - 1800)), t = A('dtable', {x: W / 2, z: L / 2, w: tw});
  const n = Math.max(2, Math.floor(tw / 600)); for (let i = 0; i < n; i++) { const x = W / 2 - tw / 2 + tw / n * (i + .5); A('chair', {x, z: L / 2 - t.d / 2 - 230, r: 0}); A('chair', {x, z: L / 2 + t.d / 2 + 230, r: 180}); }
  A('pendant', {x: W / 2, z: L / 2}); A('shelfu', {x: W / 2, z: 175, w: Math.min(1600, W - 800)}); A('plant', {x: 300, z: L - 300});
 } else if (R.kind === 'birou') {
  A('desk', {x: W / 2, z: 350, w: Math.min(1600, W - 800)}); A('ochair', {x: W / 2, z: 1050, r: 180}); A('shelfu', {x: 175, z: L / 2, r: 90, w: Math.min(1800, L - 1200)});
  A('armchair', {x: W - 600, z: L - 600, r: -135}); A('floorlamp', {x: W - 260, z: L - 1250}); A('plant', {x: W - 300, z: 300}); A('rug', {x: W / 2, z: L / 2 + 200, w: 1800, d: 1300});
 } else {
  const sofa = A(W > 4600 && L > 4200 ? 'sofa_l' : 'sofa', {x: W / 2, z: L, r: 180}); sofa.z = L - sofa.d / 2;
  A('tv', {x: W / 2, z: 210, w: Math.min(2000, W - 1200)});
  A('coffee', {x: W / 2, z: L - sofa.d - 650}); A('rug', {x: W / 2, z: L - sofa.d - 600, w: Math.min(2400, W - 900), d: 1700});
  if (W > 3600) A('armchair', {x: 600, z: L - sofa.d - 650, r: 90});
  A('floorlamp', {x: W - 300, z: L - 300}); A('plant', {x: 300, z: 300}); A('pendant', {x: W / 2, z: L - sofa.d - 650});
  const win = R.open.find(o => o.side === 'N' && o.kind === 'win'); if (win) A('curtain', {x: win.off + win.w / 2, z: 40, w: Math.min(W, win.w + 800)});
  if (L > 4500) A('shelfu', {x: W - 175, z: L / 2 - 600, r: -90});
 }
}
function iAvoidDoors(R) {
 for (const o of R.open.filter(o => o.kind === 'door')) { const z = iOpenZone(R, o, o.w + 100), ns = o.side === 'N' || o.side === 'S';
  for (const it of R.items) { const d = IT[it.t]; if (d.flat || d.ceil || d.flat2 || it.t === 'art' || it.t === 'mirror') continue; const f = iFoot(it);
   if (!(it.x - f.hw < z[2] && it.x + f.hw > z[0] && it.z - f.hd < z[3] && it.z + f.hd > z[1])) continue;
   const c = [[z[0] - f.hw - 60, it.z], [z[2] + f.hw + 60, it.z], [it.x, z[1] - f.hd - 60], [it.x, z[3] + f.hd + 60]].filter(([X, Z]) => X >= f.hw && X <= R.W - f.hw && Z >= f.hd && Z <= R.L - f.hd)
    .sort((p, q) => Math.hypot(p[0] - it.x, p[1] - it.z) - Math.hypot(q[0] - it.x, q[1] - it.z));
   if (c.length) { it.x = c[0][0]; it.z = c[0][1]; }
   else if (ns && it.w > 1200) { const room = Math.max(z[0], R.W - z[2]) - 120; if (room > 1200) { it.w = Math.min(it.w, room); const f2 = iFoot(it); it.x = z[0] > R.W - z[2] ? z[0] - f2.hw - 60 : z[2] + f2.hw + 60; } } } }
}
/* verificări de amenajare */
function iChecks(R) {
 const out = [], solid = R.items.filter(i => !IT[i.t].flat && !IT[i.t].ceil && !IT[i.t].flat2 && i.t !== 'art' && i.t !== 'mirror');
 const box = i => { const f = iFoot(i); return [i.x - f.hw, i.z - f.hd, i.x + f.hw, i.z + f.hd]; };
 for (let a = 0; a < solid.length; a++) for (let b = a + 1; b < solid.length; b++) { const A = box(solid[a]), B = box(solid[b]);
  const ox = Math.min(A[2], B[2]) - Math.max(A[0], B[0]), oz = Math.min(A[3], B[3]) - Math.max(A[1], B[1]);
  if (ox > 40 && oz > 40) out.push(['err', WL(`${solid[a].name} se suprapune cu ${solid[b].name}`, `${solid[a].name} overlaps ${solid[b].name}`)]); }
 for (const o of R.open.filter(o => o.kind === 'door')) { const zone = iOpenZone(R, o, o.w);
  for (const i of solid) { const B = box(i); if (B[0] < zone[2] && B[2] > zone[0] && B[1] < zone[3] && B[3] > zone[1]) out.push(['err', WL(`${i.name} blochează deschiderea ușii`, `${i.name} blocks the door swing`)]); } }
 for (const o of R.open.filter(o => o.kind === 'win')) { const zone = iOpenZone(R, o, 250);
  for (const i of solid) { const B = box(i); if (i.h > o.sill + 50 && B[0] < zone[2] && B[2] > zone[0] && B[1] < zone[3] && B[3] > zone[1]) out.push(['warn', WL(`${i.name} acoperă fereastra (e mai înalt decât parapetul)`, `${i.name} covers the window (taller than the sill)`)]); } }
 const bed = R.items.find(i => i.t === 'bed' || i.t === 'bed1');
 if (bed) { const B = box(bed); const free = Math.min(B[0], R.W - B[2]); if (bed.t === 'bed' && free < 550 && Math.max(B[0], R.W - B[2]) < 550) out.push(['warn', WL('Lasă cel puțin 55–60 cm de trecere pe o parte a patului', 'Leave at least 55–60 cm of walkway beside the bed')]); }
 for (const i of R.items.filter(i => i.t === 'pendant' && R.H - iDrop(i) < 2000)) { const over = R.items.some(t => ['dtable', 'coffee', 'desk'].includes(t.t) && Math.abs(t.x - i.x) < t.w / 2 && Math.abs(t.z - i.z) < t.d / 2);
  if (!over) out.push(['warn', WL('Lustra coboară sub 2 m și nu e deasupra unei mese — te poți lovi de ea', 'The pendant hangs below 2 m and is not above a table — people may hit it')]); }
 const tv = R.items.find(i => i.t === 'tv'), sofa = R.items.find(i => i.t === 'sofa' || i.t === 'sofa_l');
 if (tv && sofa) { const d = Math.hypot(tv.x - sofa.x, tv.z - sofa.z); if (d < 1800) out.push(['warn', WL('Canapeaua e prea aproape de televizor (sub 1,8 m)', 'The sofa is too close to the TV (under 1.8 m)')]); }
 if (!out.length) out.push(['ok', WL('Circulație liberă: nimic suprapus, ușile și ferestrele sunt libere', 'Clear circulation: nothing overlaps, doors and windows are clear')]);
 return out;
}
function iOpenZone(R, o, depth) { // dreptunghiul din cameră din fața golului
 if (o.side === 'N') return [o.off, 0, o.off + o.w, depth]; if (o.side === 'S') return [o.off, R.L - depth, o.off + o.w, R.L];
 if (o.side === 'W') return [0, o.off, depth, o.off + o.w]; return [R.W - depth, o.off, R.W, o.off + o.w];
}
function iDrop(it) { return it.e || (it.t === 'pendant' ? 900 : it.h); }
/* listă de cumpărături */
function iWallArea(R) { const per = 2 * (R.W + R.L) / 1000, gross = per * R.H / 1000, op = R.open.reduce((a, o) => a + o.w * o.h / 1e6, 0); return {per, gross, net: Math.max(0, gross - op), op}; }
function iRows() {
 const rows = [];
 for (const R of IS.rooms) {
  const g = R.name; R.items.forEach(i => rows.push({g, n: i.name + (i.link ? ' · ' + i.link : ''), q: 1, u: WL('buc', 'pcs'), pu: i.p}));
  const A = iWallArea(R), fl = R.W * R.L / 1e6, liters = Math.ceil(A.net * IS.fin.coats / Math.max(1, IS.fin.cov) * 1.05 * 10) / 10;
  rows.push({g, n: WL(`Vopsea lavabilă pereți (${IS.fin.coats} straturi, ${fmtN(A.net, 1)} m²)`, `Wall paint (${IS.fin.coats} coats, ${fmtN(A.net, 1)} m²)`), q: liters, u: 'l', pu: IS.fin.paint, pk: 'paint'});
  rows.push({g, n: `${FLOORS[R.floor].n} (${fmtN(fl, 1)} m² + 8%)`, q: Math.ceil(fl * 1.08 * 10) / 10, u: 'm²', pu: R.fp, pk: 'fp:' + R.id});
 }
 return rows;
}
/* 3D */
function i3Build() {
 if (!I3) return; I3.clear(); const R = iRoom(), g = I3.group, M = v => v / 1000, W = M(R.W), L = M(R.L), H = M(R.H);
 const ft = stTex(R.floor, R.fc), rep = R.floor === 'tile' ? 3.33 : R.floor === 'tilebig' ? 1.67 : 1; ft.repeat.set(W * rep / (R.floor === 'wood' ? 1.2 : 1), L * rep / (R.floor === 'wood' ? 1.2 : 1));
 const floor = new THREE.Mesh(new THREE.BoxGeometry(W + .24, .04, L + .24), stMat('#ffffff', {map: ft, roughness: R.floor === 'tile' || R.floor === 'tilebig' ? .35 : .7}));
 floor.position.set(W / 2, -.02, L / 2); floor.receiveShadow = true; g.add(floor);
 const wm = stMat(R.wall, {roughness: .92}), T = .12, walls = {};
 const sides = {N: {len: R.W, at: (s, e) => [M(s), M(e), -T / 2, 'x']}, S: {len: R.W, at: (s, e) => [M(s), M(e), L + T / 2, 'x']},
  W: {len: R.L, at: (s, e) => [M(s), M(e), -T / 2, 'z']}, E: {len: R.L, at: (s, e) => [M(s), M(e), W + T / 2, 'z']}};
 for (const [k, sd] of Object.entries(sides)) {
  const wg = new THREE.Group(); wg.userData.side = k; g.add(wg); walls[k] = wg;
  const ops = R.open.filter(o => o.side === k).sort((a, b) => a.off - b.off); let pos = k === 'N' || k === 'S' ? -120 : -120; const end = sd.len + 120;
  const seg = (s, e, y0, y1, mat = wm) => { if (e - s < 1 || y1 - y0 < 1) return; const [a, b, c, ax] = sd.at(s, e), len = b - a, mid = (a + b) / 2, hh = M(y1 - y0), yy = M(y0) + hh / 2;
   if (ax === 'x') stBox(wg, len, hh, T, mid, yy, c, mat); else stBox(wg, T, hh, len, c, yy, mid, mat); };
  for (const o of ops) { const s = stClamp(o.off, 0, sd.len), e = stClamp(o.off + o.w, 0, sd.len), top = Math.min(R.H, o.sill + o.h);
   seg(pos, s, 0, R.H); seg(s, e, 0, o.sill); seg(s, e, top, R.H);
   const [a, b, c, ax] = sd.at(s, e), len = b - a, mid = (a + b) / 2, hh = M(top - o.sill), yy = M(o.sill) + hh / 2;
   if (o.kind === 'win') { const gm = stMat('#bcd6e6', {transparent: true, opacity: .35, roughness: .05, metalness: .1}), fm = stMat('#f2f2f0');
    if (ax === 'x') { stBox(wg, len, hh, .02, mid, yy, c, gm); stBox(wg, len, .06, T + .02, mid, M(o.sill) + .03, c, fm); stBox(wg, len, .06, T + .02, mid, M(top) - .03, c, fm); stBox(wg, .06, hh, T + .02, a + .03, yy, c, fm); stBox(wg, .06, hh, T + .02, b - .03, yy, c, fm); stBox(wg, .05, hh, T, mid, yy, c, fm); }
    else { stBox(wg, .02, hh, len, c, yy, mid, gm); stBox(wg, T + .02, .06, len, c, M(o.sill) + .03, mid, fm); stBox(wg, T + .02, .06, len, c, M(top) - .03, mid, fm); stBox(wg, T + .02, hh, .06, c, yy, a + .03, fm); stBox(wg, T + .02, hh, .06, c, yy, b - .03, fm); stBox(wg, T, hh, .05, c, yy, mid, fm); } }
   else { const dm = stMat('#7a5c43', {roughness: .6}); if (ax === 'x') stBox(wg, len - .02, hh - .01, .04, mid, yy, c, dm); else stBox(wg, .04, hh - .01, len - .02, c, yy, mid, dm); }
   pos = e; }
  seg(pos, end, 0, R.H);
  const sk = stMat('#f5f5f2'); const [a, b, c, ax] = sd.at(-60, sd.len + 60); if (ax === 'x') stBox(wg, b - a, .08, .015, (a + b) / 2, .04, k === 'N' ? .008 : L - .008, sk); else stBox(wg, .015, .08, b - a, k === 'W' ? .008 : W - .008, .04, (a + b) / 2, sk);
 }
 for (const it of R.items) { const ig = new THREE.Group(); iMesh(ig, it, R); ig.position.set(M(it.x), IT[it.t].ceil ? M(R.H - iDrop(it)) : M(it.e || 0), M(it.z)); ig.rotation.y = it.r * Math.PI / 180; ig.userData.iid = it.id; g.add(ig); if (it.id === ISel) ig.add(iSelBox(it)); }
 const out = {N: [0, -1], S: [0, 1], W: [-1, 0], E: [1, 0]}, cen = {N: [W / 2, 0], S: [W / 2, L], W: [0, L / 2], E: [W, L / 2]};
 I3.onFrame = cam => { for (const k in walls) { const [nx, nz] = out[k], [cx, cz] = cen[k]; walls[k].visible = (cam.position.x - cx) * nx + (cam.position.z - cz) * nz < 0.3; } };
 I3.req();
}
function iSelBox(it) { const M = v => v / 1000, b = new THREE.Box3Helper(new THREE.Box3(new THREE.Vector3(-M(it.w) / 2 - .02, 0, -M(it.d) / 2 - .02), new THREE.Vector3(M(it.w) / 2 + .02, M(it.h) + .02, M(it.d) / 2 + .02)), 0xc9a55a); return b; }
function iMesh(g, it, R) {
 const M = v => v / 1000, w = M(it.w), d = M(it.d), h = M(it.h), col = new THREE.Color(it.col), m = stMat(col), lite = stMat(col.clone().offsetHSL(0, -.05, .08)), dark = stMat('#222', {roughness: .5}), metal = stMat('#2a2a2a', {metalness: .6, roughness: .35});
 const B = (bw, bh, bd, x, y, z, mm = m) => stBox(g, bw, bh, bd, x, y, z, mm);
 const legs = (lw, ld, lh, r = .02, mm = dark) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([sx, sz]) => stCyl(g, r, r, lh, sx * (lw / 2 - .05), lh / 2, sz * (ld / 2 - .05), mm, 10));
 switch (it.t) {
  case 'sofa': case 'armchair': case 'sofa_l': {
   const dep = it.t === 'sofa_l' ? Math.min(d, .98) : d, z0 = -d / 2 + dep / 2, arm = it.t === 'armchair' ? .16 : .2;
   legs(w, dep, .1); B(w, .3, dep, 0, .25, z0); B(w, h - .1, .2, 0, (h - .1) / 2 + .1, -d / 2 + .1); B(arm, .62 - .1, dep, -w / 2 + arm / 2, .41, z0); B(arm, .62 - .1, dep, w / 2 - arm / 2, .41, z0);
   const n = it.t === 'armchair' ? 1 : Math.max(2, Math.round((w - 2 * arm) / .75)), cw = (w - 2 * arm) / n;
   for (let i = 0; i < n; i++) { B(cw - .02, .14, dep - .26, -w / 2 + arm + cw * (i + .5), .47, z0 + .06, lite); B(cw - .04, .42, .16, -w / 2 + arm + cw * (i + .5), .66, -d / 2 + .27, lite); }
   if (it.t === 'sofa_l') { const cl = d - dep; B(.9, .3, cl + .01, w / 2 - .45, .25, d / 2 - cl / 2); B(.86, .14, cl, w / 2 - .45, .47, d / 2 - cl / 2, lite); }
   break; }
  case 'coffee': B(w, .04, d, 0, h - .02, 0); legs(w, d, h - .04, .018, metal); B(w - .1, .02, d - .1, 0, .12, 0, lite); break;
  case 'tv': B(w, h, d, 0, h / 2 + .05, 0); legs(w, d, .05, .015, metal); for (let i = 1; i < 3; i++) B(.004, h - .06, .002, -w / 2 + w / 3 * i, h / 2 + .05, d / 2 + .001, dark);
   { const sw = Math.min(1.45, w * .8), sh = sw * .5625; B(sw, sh, .035, 0, h + .05 + .25 + sh / 2, -d / 2 + .12, stMat('#0b0b0c', {roughness: .15, metalness: .3})); B(.25, .25, .05, 0, h + .05 + .125, -d / 2 + .12, dark); } break;
  case 'rug': B(w, .012, d, 0, .006, 0, stMat(col, {map: stTex('carpet', it.col), roughness: 1})); break;
  case 'shelfu': { const t = .022; B(t, h, d, -w / 2 + t / 2, h / 2, 0); B(t, h, d, w / 2 - t / 2, h / 2, 0); B(w, t, d, 0, h - t / 2, 0); B(w, .06, d, 0, .03, 0); B(w, h, .008, 0, h / 2, -d / 2 + .004, lite);
   const ns = 5; for (let i = 1; i < ns; i++) { const y = .06 + (h - .08) / ns * i; B(w - 2 * t, t, d - .01, 0, y, 0); }
   const bc = ['#7c3b2e', '#2e4b5c', '#c9a55a', '#4f6b4a', '#ddd2bb', '#3b3b3b']; for (let i = 0; i < ns; i++) { let x = -w / 2 + .05; const y0 = .06 + (h - .08) / ns * i + t; let k = i * 3;
    while (x < w / 2 - .12 && (i % 2 === 0 || x < 0)) { const bw = .025 + ((k * 7) % 5) * .008, bh = .18 + ((k * 3) % 4) * .03; stBox(g, bw, bh, d * .7, x + bw / 2, y0 + bh / 2, 0, stMat(bc[k % bc.length])); x += bw + .003; k++; } } break; }
  case 'floorlamp': stCyl(g, .16, .18, .03, 0, .015, 0, metal); stCyl(g, .012, .012, h - .3, 0, (h - .3) / 2, 0, metal); stCyl(g, .14, .22, .3, 0, h - .15, 0, stMat('#f3ead8', {emissive: new THREE.Color('#ffcf8a'), emissiveIntensity: .55, side: THREE.DoubleSide}), 24); break;
  case 'bed': case 'bed1': { const hb = .08; B(w, .28, d - hb, 0, .2, hb / 2); legs(w, d - hb, .08); B(w - .04, .24, d - hb - .04, 0, .45, hb / 2, stMat('#f4f2ee'));
   B(w + .02, .05, (d - hb) * .62, 0, .58, d / 2 - (d - hb) * .31, lite); B(w + .02, .3, .03, 0, .42, d / 2 + .005, lite); B(w, h, hb, 0, h / 2, -d / 2 + hb / 2);
   const np = it.t === 'bed' ? 2 : 1; for (let i = 0; i < np; i++) B((w - .2) / np - .06, .14, .4, -w / 2 + .1 + (w - .2) / np * (i + .5), .63, -d / 2 + hb + .28, stMat('#fbfaf7')); break; }
  case 'nightst': case 'dresser': { B(w, h - .08, d, 0, (h - .08) / 2 + .08, 0); legs(w, d, .08, .015); const n = it.t === 'dresser' ? 4 : 2; for (let i = 1; i < n; i++) B(w - .02, .004, .002, 0, .08 + (h - .08) / n * i, d / 2 + .001, dark);
   for (let i = 0; i < n; i++) B(.12, .015, .02, 0, .08 + (h - .08) / n * (i + .5), d / 2 + .01, metal); break; }
  case 'wardrobe': { B(w, h, d, 0, h / 2, 0); const n = Math.max(2, Math.round(w / .5)); for (let i = 1; i < n; i++) B(.004, h - .1, .002, -w / 2 + w / n * i, h / 2, d / 2 + .001, dark);
   for (let i = 0; i < n; i++) B(.015, .3, .02, -w / 2 + w / n * (i + .5) + (i % 2 ? -1 : 1) * (w / n / 2 - .06), h * .5, d / 2 + .012, metal); break; }
  case 'mirror': B(w, h, .025, 0, h / 2, 0, metal); B(w - .04, h - .04, .006, 0, h / 2, .014, stMat('#b8c7ce', {metalness: .35, roughness: .08})); break;
  case 'dtable': case 'desk': B(w, .04, d, 0, h - .02, 0); legs(w, d, h - .04, it.t === 'desk' ? .018 : .03, it.t === 'desk' ? metal : m); if (it.t === 'desk') B(.4, .14, d - .1, w / 2 - .25, h - .11, 0, lite); break;
  case 'chair': B(w, .05, d - .04, 0, .45, .02); legs(w, d - .04, .43, .015, it.col === '#222' ? metal : dark); B(w, .38, .04, 0, .45 + .22, -d / 2 + .04); break;
  case 'ochair': stCyl(g, .3, .3, .03, 0, .05, 0, metal, 5); stCyl(g, .025, .025, .4, 0, .25, 0, metal); B(w * .75, .08, d * .72, 0, .48, 0); B(w * .7, .55, .06, 0, .85, -d * .32); break;
  case 'pendant': { const cord = Math.max(.05, M(iDrop(it)) - h); stCyl(g, .004, .004, cord, 0, h + cord / 2, 0, dark, 6);
   stCyl(g, w * .12, w / 2, h, 0, h / 2, 0, stMat(it.col, {metalness: .5, roughness: .35, side: THREE.DoubleSide}), 28); stCyl(g, w / 2 - .02, w / 2 - .02, .01, 0, .006, 0, stMat('#fff4dc', {emissive: new THREE.Color('#ffd79a'), emissiveIntensity: 1}), 28); break; }
  case 'clight': stCyl(g, w / 2, w / 2, h, 0, h / 2, 0, stMat('#fbf7ee', {emissive: new THREE.Color('#ffe6bd'), emissiveIntensity: .6}), 32); break;
  case 'plant': { stCyl(g, w * .32, w * .26, h * .3, 0, h * .15, 0, stMat(it.col), 20); const lf = stMat('#4f7a45', {roughness: .9});
   for (let i = 0; i < 7; i++) { const a = i * 2.4, r = w * .2 * (i % 3) / 2; const s = new THREE.Mesh(new THREE.SphereGeometry(w * (.26 - i * .012), 12, 10), lf); s.position.set(Math.cos(a) * r, h * .42 + i * h * .075, Math.sin(a) * r); s.castShadow = true; g.add(s); } break; }
  case 'curtain': { const n = Math.max(6, Math.round(w / .12)); for (let i = 0; i < n; i++) stBox(g, w / n + .01, h, .03, -w / 2 + w / n * (i + .5), h / 2, (i % 2 ? .02 : -.01), i % 2 ? m : lite); stCyl(g, .012, .012, w + .2, 0, h + .02, 0, metal).rotation.z = Math.PI / 2; break; }
  case 'art': B(w, h, .03, 0, h / 2, 0, stMat('#1d1d1d')); B(w - .06, h - .06, .01, 0, h / 2, .018, stMat(it.col)); B((w - .06) * .45, (h - .06) * .55, .005, -(w - .06) * .14, h / 2 + .03, .025, stMat(new THREE.Color(it.col).offsetHSL(.08, .1, .15))); break;
  case 'pouf': stCyl(g, w / 2, w / 2, h, 0, h / 2, 0, m, 28); break;
  default: B(w, h, d, 0, h / 2, 0);
 }
}
/* plan 2D */
function iDraw(cv, light) {
 const dpr = cv._dpr || 1, R = iRoom(), x = cv.getContext('2d'); x.setTransform(dpr, 0, 0, dpr, 0, 0); const Wc = cv.width / dpr, Hc = cv.height / dpr, pad = Math.max(58, Math.min(84, Wc * .08)), k = Math.min((Wc - 2 * pad) / R.W, (Hc - 2 * pad) / R.L), ox = (Wc - R.W * k) / 2, oz = (Hc - R.L * k) / 2;
 const P = (X, Z) => [ox + X * k, oz + Z * k]; cv._t = {k, ox, oz};
 x.fillStyle = light ? '#ffffff' : '#121417'; x.fillRect(0, 0, Wc, Hc);
 x.fillStyle = light ? '#f6f3ee' : '#1b1e22'; x.fillRect(ox, oz, R.W * k, R.L * k);
 x.strokeStyle = light ? '#efe9df' : '#22262b'; x.lineWidth = 1; for (let g = 500; g < R.W; g += 500) { x.beginPath(); x.moveTo(...P(g, 0)); x.lineTo(...P(g, R.L)); x.stroke(); } for (let g = 500; g < R.L; g += 500) { x.beginPath(); x.moveTo(...P(0, g)); x.lineTo(...P(R.W, g)); x.stroke(); }
 const T = 120 * k; x.fillStyle = light ? '#333' : '#c9c4ba'; x.fillRect(ox - T, oz - T, R.W * k + 2 * T, T); x.fillRect(ox - T, oz + R.L * k, R.W * k + 2 * T, T); x.fillRect(ox - T, oz, T, R.L * k); x.fillRect(ox + R.W * k, oz, T, R.L * k);
 for (const o of R.open) { let a, b; const s = o.off, e = o.off + o.w;
  if (o.side === 'N') { a = P(s, 0); b = P(e, 0); x.clearRect(a[0], a[1] - T, b[0] - a[0], T); } else if (o.side === 'S') { a = P(s, R.L); b = P(e, R.L); x.clearRect(a[0], a[1], b[0] - a[0], T); }
  else if (o.side === 'W') { a = P(0, s); b = P(0, e); x.clearRect(a[0] - T, a[1], T, b[1] - a[1]); } else { a = P(R.W, s); b = P(R.W, e); x.clearRect(a[0], a[1], T, b[1] - a[1]); }
  x.fillStyle = light ? '#fff' : '#121417'; const rr = o.side === 'N' ? [a[0], a[1] - T, b[0] - a[0], T] : o.side === 'S' ? [a[0], a[1], b[0] - a[0], T] : o.side === 'W' ? [a[0] - T, a[1], T, b[1] - a[1]] : [a[0], a[1], T, b[1] - a[1]]; x.fillRect(...rr);
  if (o.kind === 'win') { x.strokeStyle = '#6fa8d6'; x.lineWidth = 2; x.strokeRect(...rr); x.beginPath(); if (o.side === 'N' || o.side === 'S') { x.moveTo(rr[0], rr[1] + T / 2); x.lineTo(rr[0] + rr[2], rr[1] + T / 2); } else { x.moveTo(rr[0] + T / 2, rr[1]); x.lineTo(rr[0] + T / 2, rr[1] + rr[3]); } x.stroke(); }
  else { x.strokeStyle = light ? '#555' : '#c9a55a'; x.lineWidth = 1.5; const L = o.w * k; x.beginPath();
   if (o.side === 'N') { x.moveTo(a[0], a[1]); x.lineTo(a[0], a[1] + L); x.moveTo(a[0], a[1] + L); x.arc(a[0], a[1], L, Math.PI / 2, 0, true); }
   else if (o.side === 'S') { x.moveTo(a[0], a[1]); x.lineTo(a[0], a[1] - L); x.moveTo(a[0], a[1] - L); x.arc(a[0], a[1], L, -Math.PI / 2, 0); }
   else if (o.side === 'W') { x.moveTo(a[0], a[1]); x.lineTo(a[0] + L, a[1]); x.moveTo(a[0] + L, a[1]); x.arc(a[0], a[1], L, 0, Math.PI / 2); }
   else { x.moveTo(a[0], a[1]); x.lineTo(a[0] - L, a[1]); x.moveTo(a[0] - L, a[1]); x.arc(a[0], a[1], L, Math.PI, Math.PI / 2, true); } x.stroke(); } }
 const order = R.items.slice().sort((a, b) => (IT[b.t].flat ? 1 : 0) - (IT[a.t].flat ? 1 : 0));
 for (const it of order) { const c = iCorners(it).map(([X, Z]) => P(X, Z)), sel = it.id === ISel, ceil = IT[it.t].ceil;
  x.beginPath(); c.forEach((p, i) => i ? x.lineTo(...p) : x.moveTo(...p)); x.closePath();
  x.fillStyle = it.col; x.globalAlpha = IT[it.t].flat ? .45 : ceil ? .25 : .9; x.fill(); x.globalAlpha = 1;
  x.setLineDash(ceil ? [5, 4] : []); x.strokeStyle = sel ? '#c9a55a' : (light ? '#444' : '#0b0b0b'); x.lineWidth = sel ? 3 : 1.2; x.stroke(); x.setLineDash([]);
  const a = it.r * Math.PI / 180, fx = (c[2][0] + c[3][0]) / 2, fz = (c[2][1] + c[3][1]) / 2; if (!IT[it.t].flat && !ceil) { x.strokeStyle = sel ? '#c9a55a' : 'rgba(255,255,255,.55)'; x.lineWidth = 2.5; x.beginPath(); x.moveTo(c[2][0], c[2][1]); x.lineTo(c[3][0], c[3][1]); x.stroke(); }
  const [cx, cz] = P(it.x, it.z), fs = Math.max(10, Math.min(13, Math.min(it.w, it.d) * k / 4));
  if (Math.min(it.w, it.d) * k > 26) { x.font = `600 ${fs}px Inter,Arial`; x.textAlign = 'center'; x.textBaseline = 'middle'; const lum = new THREE.Color(it.col).getHSL({}).l;
   x.fillStyle = IT[it.t].flat || ceil ? (light ? '#222' : '#ddd') : lum > .55 ? '#1a1a1a' : '#f2f2f2'; let n = it.name; while (x.measureText(n).width > Math.max(it.w, it.d) * k * .9 && n.length > 3) n = n.slice(0, -2); x.fillText(n, cx, cz); }
  void fx; void fz; void a; }
 x.fillStyle = light ? '#222' : '#ddd'; stDim(x, ...P(0, 0), ...P(R.W, 0), `${fmtN(R.W / 10, 1)} cm`, -(T + 22), 13); stDim(x, ...P(0, R.L), ...P(0, 0), `${fmtN(R.L / 10, 1)} cm`, -(T + 22), 13);
 const s = iRoom().items.find(i => i.id === ISel); if (s) { const f = iFoot(s), [l, t] = P(s.x - f.hw, s.z - f.hd), [rr, bb] = P(s.x + f.hw, s.z + f.hd);
  x.fillStyle = '#c9a55a'; x.font = '600 11px Inter,Arial'; x.textAlign = 'center';
  [[l - ox, (l + ox) / 2, (t + bb) / 2, s.x - f.hw], [ox + R.W * k - rr, (rr + ox + R.W * k) / 2, (t + bb) / 2, R.W - s.x - f.hw], [t - oz, (l + rr) / 2, (t + oz) / 2, s.z - f.hd], [oz + R.L * k - bb, (l + rr) / 2, (bb + oz + R.L * k) / 2, R.L - s.z - f.hd]].forEach(([px, mx, my, v]) => { if (px > 24 && v > 30) x.fillText(`${Math.round(v / 10)} cm`, mx, my); }); }
 x.textAlign = 'start';
}
function i2DBind(cv) {
 let drag = null;
 const toW = e => { const r = cv.getBoundingClientRect(), t = cv._t; return [((e.clientX - r.left) - t.ox) / t.k, ((e.clientY - r.top) - t.oz) / t.k]; };
 const hit = (X, Z) => { const R = iRoom(); const list = R.items.slice().reverse().sort((a, b) => (IT[a.t].flat ? 1 : 0) - (IT[b.t].flat ? 1 : 0));
  return list.find(it => { const a = -it.r * Math.PI / 180, dx = X - it.x, dz = Z - it.z, lx = dx * Math.cos(a) + dz * Math.sin(a), lz = -dx * Math.sin(a) + dz * Math.cos(a); return Math.abs(lx) <= it.w / 2 + 40 && Math.abs(lz) <= it.d / 2 + 40; }); };
 cv.onpointerdown = e => { const [X, Z] = toW(e), it = hit(X, Z); ISel = it ? it.id : null; if (it) { drag = {id: it.id, dx: X - it.x, dz: Z - it.z, moved: false}; cv.setPointerCapture(e.pointerId); } iRefresh(true); };
 cv.onpointermove = e => { if (!drag) return; const R = iRoom(), it = R.items.find(i => i.id === drag.id); if (!it) return; const [X, Z] = toW(e); it.x = Math.round((X - drag.dx) / 10) * 10; it.z = Math.round((Z - drag.dz) / 10) * 10; iClamp(it, R); drag.moved = true; iDraw(cv); };
 cv.onpointerup = () => { if (drag && drag.moved) { iSave(); iRefresh(true); } drag = null; };
}
/* interfață */
function iOpen(ov) { iLoad(); IV = LS.get('atelia.intview') || '3d'; iRender(ov); }
function iClose() { if (I3) { I3.dispose(); I3 = null; } }
function iRefresh(keepView) { const ov = $('#stApp'); if (!ov || ov.hidden || ov.dataset.st !== 'int') return; iSide(); iRight(); iTotals(); if (IV === '3d') i3Build(); else iDraw($('#iPlan')); if (!keepView) {} }
function iTotals() { const t = stRowsTotal(iRows()), V = vatInfo(t); const el = $('#stApp .sttot b'); if (el) el.textContent = money(V.gross); }
function iRender(ov) {
 iClose(); const R = iRoom();
 ov.innerHTML = stTop(WL('🛋️ Design interior', '🛋️ Interior design'), IS.name, `<select class="inp" id="iStyle" style="height:38px;max-width:170px" aria-label="${WL('Stil', 'Style')}">${Object.entries(STYLES).map(([k, s]) => `<option value="${k}"${IS.style === k ? ' selected' : ''}>${WL('Stil', 'Style')}: ${esc(s.n)}</option>`).join('')}</select>
  <button class="ckb" id="iAuto">✨ ${WL('Aranjează automat', 'Auto-arrange')}</button><button class="ckb" id="iList">🧾 ${WL('Listă cumpărături', 'Shopping list')}</button><button class="btn gold" id="iPDF">${WL('Prezentare PDF', 'Presentation PDF')}</button>`, money(vatInfo(stRowsTotal(iRows())).gross))
 + `<div class="stbody"><div class="stside" id="iSide"></div><div class="stmain"><div class="sttabs" style="padding:8px 10px;border-bottom:1px solid var(--line)" id="iTabs"></div>
  <div class="stview" id="iView"><div class="stvbar"><button class="ckb${IV === '3d' ? ' on' : ''}" data-v="3d">3D</button><button class="ckb${IV === '2d' ? ' on' : ''}" data-v="2d">${WL('Plan 2D', '2D plan')}</button></div>
  ${IV === '2d' ? `<canvas id="iPlan"></canvas><div class="sthint">${WL('Trage piesele cu degetul sau mouse-ul · se lipesc singure de pereți · cotele aurii arată distanța până la pereți', 'Drag items with finger or mouse · they snap to walls · gold numbers show distance to walls')}</div>` : `<div class="sthint">${WL('Rotește camera cu un deget · zoom cu două degete · pereții din față se ascund singuri', 'Orbit with one finger · pinch to zoom · front walls hide automatically')}</div>`}</div></div>
  <div class="stright" id="iRight"></div></div>`;
 stBindTop(ov, v => { IS.name = v; iSave(); });
 $('#iStyle').onchange = e => { iApplyStyle(e.target.value); };
 $('#iAuto').onclick = () => { const R = iRoom(); if (R.items.length && !confirmSoft()) return; iAutoFurnish(R); ISel = null; iSave(); iRefresh(); toast(WL('Am aranjat camera după tipul ei — mută piesele cum vrei', 'Room arranged by its type — move things as you like')); };
 $('#iList').onclick = iListModal; $('#iPDF').onclick = () => iPDF().catch(e => toast(e.message));
 ov.querySelectorAll('[data-v]').forEach(b => b.onclick = () => { IV = b.dataset.v; LS.set('atelia.intview', IV); iRender(ov); });
 iTabs(); iSide(); iRight();
 if (IV === '3d') { I3 = stViewer($('#iView')); i3Build(); I3.frame(R.W / 2000, .9, R.L / 2000, Math.max(R.W, R.L) / 1000 * 1.25 + 1.5); stPick(I3, id => { ISel = id; iRefresh(true); }); }
 else { const cv = $('#iPlan'); stFit2D(cv, () => iDraw(cv)); i2DBind(cv); }
}
let _iSoft = 0; function confirmSoft() { if (Date.now() - _iSoft < 4000) return true; _iSoft = Date.now(); toast(WL('Apasă din nou ca să înlocuiești piesele din cameră', 'Tap again to replace the items in this room')); return false; }
function iTabs() { const el = $('#iTabs'); if (!el) return;
 el.innerHTML = IS.rooms.map((r, i) => `<button class="ckb${i === IS.cur ? ' on' : ''}" data-room="${i}">${esc(r.name)}</button>`).join('') + `<select class="inp" id="iAddRoom" style="height:34px;max-width:170px"><option value="">+ ${WL('Cameră nouă', 'New room')}</option>${Object.entries(ROOMT).map(([k, n]) => `<option value="${k}">${esc(n)}</option>`).join('')}</select>`;
 el.querySelectorAll('[data-room]').forEach(b => b.onclick = () => { IS.cur = +b.dataset.room; ISel = null; iSave(); iRender($('#stApp')); });
 $('#iAddRoom').onchange = e => { if (!e.target.value) return; const r = iNewRoom(e.target.value); iAutoFurnish(r); IS.rooms.push(r); IS.cur = IS.rooms.length - 1; ISel = null; iSave(); iRender($('#stApp')); }; }
function iSide() { const el = $('#iSide'); if (!el) return;
 el.innerHTML = `<div class="sth">${WL('Adaugă în cameră', 'Add to room')}</div>` + Object.entries(ICATS).map(([c, n]) => `<div class="sth" style="color:var(--gold);text-transform:none;letter-spacing:0;font-size:12px">${esc(n)}</div><div class="stcat">${Object.entries(IT).filter(([, d]) => d.c === c).map(([k, d]) => `<button data-add="${k}"><span>${d.ic}</span>${esc(d.n)}<small>${Math.round(d.w / 10)}×${Math.round(d.d / 10)} cm</small></button>`).join('')}</div>`).join('');
 el.querySelectorAll('[data-add]').forEach(b => b.onclick = () => { const R = iRoom(), t = b.dataset.add, d = IT[t], it = iItem(t, {x: R.W / 2, z: d.wall ? d.d / 2 : R.L / 2}); iClamp(it, R); R.items.push(it); ISel = it.id; iSave(); iRefresh(); }); }
function iRight() { const el = $('#iRight'); if (!el) return; const R = iRoom(), it = R.items.find(i => i.id === ISel), chk = iChecks(R);
 const checks = `<div class="sth">${WL('Verificări', 'Checks')}</div>${chk.map(([l, m]) => `<div class="stwarn ${l === 'err' ? 'err' : l === 'ok' ? 'ok' : ''}">${esc(m)}</div>`).join('')}`;
 if (it) { const pal = Object.values(STYLES).flatMap(s => [s.tex, s.tex2, s.tex3, s.wood]).filter((v, i, a) => a.indexOf(v) === i).slice(0, 18);
  el.innerHTML = `<div class="sth">${WL('Piesa selectată', 'Selected item')}</div><div class="stgrid">${stTxt('name', WL('Nume', 'Name'), it.name).replace('class="pf"', 'class="pf full"')}
  ${stNum('w', WL('Lățime (mm)', 'Width (mm)'), it.w)}${stNum('d', WL('Adâncime (mm)', 'Depth (mm)'), it.d)}${stNum('h', WL('Înălțime (mm)', 'Height (mm)'), it.h)}${stNum('e', IT[it.t].ceil ? WL('Coborâre din tavan (mm)', 'Drop from ceiling (mm)') : WL('De la podea (mm)', 'From floor (mm)'), it.e || 0)}
  ${stNum('p', WL('Preț', 'Price') + ' (' + CUR() + ')', it.p)}${stTxt('link', WL('Magazin / cod produs', 'Store / product code'), it.link)}</div>
  <div class="sth">${WL('Culoare / material', 'Colour / material')}</div><div class="stsw">${pal.map(c => `<button style="background:${c}" data-col="${c}" class="${c === it.col ? 'on' : ''}" aria-label="${c}"></button>`).join('')}<input type="color" id="iCol" value="${it.col}" style="width:34px;height:30px;border:0;background:none" aria-label="${WL('Altă culoare', 'Custom colour')}"></div>
  <div class="ckbtns" style="flex-wrap:wrap"><button class="ckb" data-rot="-90">⟲ 90°</button><button class="ckb" data-rot="90">⟳ 90°</button><button class="ckb" data-rot="15">⟳ 15°</button><button class="ckb" id="iDup">${WL('Duplică', 'Duplicate')}</button><button class="ckb" id="iDel">${WL('Șterge', 'Delete')}</button><button class="ckb" id="iDesel">${WL('Gata', 'Done')}</button></div>${checks}`;
  stBindFields(el, it, k => { if (['w', 'd', 'h', 'e', 'p'].includes(k)) it[k] = k === 'p' ? r2(it[k]) : Math.round(it[k]); if (k === 'w' || k === 'd') { it.w = Math.max(20, it.w); it.d = Math.max(10, it.d); } iClamp(it, R); iSave(); iRefresh(); }, ['w', 'd', 'h', 'e', 'p']);
  el.querySelectorAll('[data-col]').forEach(b => b.onclick = () => { it.col = b.dataset.col; iSave(); iRefresh(); }); $('#iCol').onchange = e => { it.col = e.target.value; iSave(); iRefresh(); };
  el.querySelectorAll('[data-rot]').forEach(b => b.onclick = () => { it.r = ((it.r + +b.dataset.rot) % 360 + 360) % 360; if (it.r > 180) it.r -= 360; iClamp(it, R); iSave(); iRefresh(); });
  $('#iDup').onclick = () => { const c = Object.assign({}, it, {id: nid(), x: it.x + 200, z: it.z + 200}); iClamp(c, R); R.items.push(c); ISel = c.id; iSave(); iRefresh(); };
  $('#iDel').onclick = () => { R.items = R.items.filter(i => i !== it); ISel = null; iSave(); iRefresh(); }; $('#iDesel').onclick = () => { ISel = null; iRefresh(); };
  return; }
 const A = iWallArea(R);
 el.innerHTML = `<div class="sth">${WL('Camera', 'Room')}</div><div class="stgrid">${stTxt('name', WL('Nume', 'Name'), R.name)}${stSel('kind', WL('Tip', 'Type'), R.kind, ROOMT)}
  ${stNum('W', WL('Lățime (mm)', 'Width (mm)'), R.W)}${stNum('L', WL('Lungime (mm)', 'Length (mm)'), R.L)}${stNum('H', WL('Înălțime (mm)', 'Height (mm)'), R.H)}${stNum('fp', WL('Pardoseală', 'Flooring') + ' ' + CUR() + '/m²', R.fp)}</div>
  <div class="stkpi"><div><b>${fmtN(R.W * R.L / 1e6, 1)} m²</b><small>${WL('suprafață podea', 'floor area')}</small></div><div><b>${fmtN(A.net, 1)} m²</b><small>${WL('pereți de vopsit', 'walls to paint')}</small></div></div>
  <div class="sth">${WL('Culoare pereți', 'Wall colour')}</div><div class="stsw">${WALLC.map(c => `<button style="background:${c}" data-wall="${c}" class="${c === R.wall ? 'on' : ''}" aria-label="${c}"></button>`).join('')}<input type="color" id="iWallC" value="${R.wall}" style="width:34px;height:30px;border:0;background:none" aria-label="${WL('Altă culoare', 'Custom colour')}"></div>
  <div class="stgrid">${stSel('floor', WL('Pardoseală', 'Flooring'), R.floor, Object.fromEntries(Object.entries(FLOORS).map(([k, f]) => [k, f.n])))}<label class="pf"><span>${WL('Nuanță pardoseală', 'Floor tone')}</span><input type="color" class="inp" data-fc value="${R.fc}" style="height:40px;padding:2px"></label></div>
  <div class="sth">${WL('Ferestre și uși', 'Windows & doors')}</div><div class="stlist">${R.open.map(o => `<div class="stcard"><div class="stgrid">${stSel('kind:' + o.id, WL('Tip', 'Type'), o.kind, {win: WL('Fereastră', 'Window'), door: WL('Ușă', 'Door')})}${stSel('side:' + o.id, WL('Perete', 'Wall'), o.side, {N: WL('Sus (N)', 'Top (N)'), S: WL('Jos (S)', 'Bottom (S)'), W: WL('Stânga (V)', 'Left (W)'), E: WL('Dreapta (E)', 'Right (E)')})}
   ${stNum('off:' + o.id, WL('Distanță din colț', 'From corner'), o.off)}${stNum('w:' + o.id, WL('Lățime', 'Width'), o.w)}${stNum('h:' + o.id, WL('Înălțime', 'Height'), o.h)}${o.kind === 'win' ? stNum('sill:' + o.id, WL('Parapet', 'Sill'), o.sill) : ''}</div><button class="ckb" data-delop="${o.id}" style="margin-top:6px">${WL('Șterge', 'Remove')}</button></div>`).join('')}</div>
  <div class="ckbtns"><button class="ckb" data-addop="win">+ ${WL('Fereastră', 'Window')}</button><button class="ckb" data-addop="door">+ ${WL('Ușă', 'Door')}</button>${IS.rooms.length > 1 ? `<button class="ckb" id="iDelRoom">${WL('Șterge camera', 'Delete room')}</button>` : ''}</div>${checks}
  <div class="stnote">${WL('Atinge o piesă pe plan sau în 3D din lista din stânga ca s-o modifici.', 'Tap an item in the plan to edit it.')}</div>`;
 el.querySelectorAll('[data-f]').forEach(e => e.onchange = () => { const [k, oid] = e.dataset.f.split(':'); const tgt = oid ? R.open.find(o => o.id === oid) : R; let v = e.value;
  if (['W', 'L', 'H', 'off', 'w', 'h', 'sill', 'fp'].includes(k)) v = Math.max(0, +String(v).replace(',', '.') || 0); else v = cleanTxt(v);
  if (k === 'W' || k === 'L') v = stClamp(v, 1200, 15000); if (k === 'H') v = stClamp(v, 2000, 6000); tgt[k] = k === 'fp' ? r2(v) : v;
  if (k === 'floor') R.fp = r2(FLOORS[v].p * DEF_F()); if (k === 'kind' && !oid) { R.name = ROOMT[v]; }
  if (oid && tgt.kind === 'door') tgt.sill = 0; R.items.forEach(i => iClamp(i, R)); iSave(); iTabs(); iRefresh(); });
 el.querySelectorAll('[data-wall]').forEach(b => b.onclick = () => { R.wall = b.dataset.wall; iSave(); iRefresh(); }); $('#iWallC').onchange = e => { R.wall = e.target.value; iSave(); iRefresh(); };
 el.querySelector('[data-fc]').onchange = e => { R.fc = e.target.value; iSave(); iRefresh(); };
 el.querySelectorAll('[data-addop]').forEach(b => b.onclick = () => { const k = b.dataset.addop; R.open.push({id: nid(), side: 'E', kind: k, off: 600, w: k === 'win' ? 1200 : 900, h: k === 'win' ? 1400 : 2100, sill: k === 'win' ? 900 : 0}); iSave(); iRefresh(); });
 el.querySelectorAll('[data-delop]').forEach(b => b.onclick = () => { R.open = R.open.filter(o => o.id !== b.dataset.delop); iSave(); iRefresh(); });
 const dr = $('#iDelRoom'); if (dr) dr.onclick = () => { if (!confirmSoft()) return; IS.rooms.splice(IS.cur, 1); IS.cur = 0; ISel = null; iSave(); iRender($('#stApp')); };
}
function iApplyStyle(k) { const s = STYLES[k]; if (!s) return; IS.style = k;
 for (const R of IS.rooms) { R.wall = s.wall; R.floor = s.floor; R.fc = s.fc; R.fp = r2(FLOORS[s.floor].p * DEF_F()); for (const i of R.items) i.col = s[IT[i.t].col] || i.col; }
 iSave(); iRefresh(); toast(WL(`Stil ${s.n} aplicat în toate camerele`, `${s.n} style applied to every room`)); }
function iListModal() { modalState = {intlist: 1}; const rows = iRows();
 openModal(`${mhead(WL('Listă de cumpărături', 'Shopping list'), WL('Toate camerele · prețurile se pot modifica', 'All rooms · prices are editable'))}<div class="sttabw">${stTable(rows, true)}</div>
 <div class="stgrid" style="margin-top:10px">${stNum('cov', WL('Randament vopsea (m²/l/strat)', 'Paint coverage (m²/l/coat)'), IS.fin.cov)}${stNum('coats', WL('Straturi', 'Coats'), IS.fin.coats)}</div>
 <div class="ckbtns" style="margin-top:10px"><button class="ckb" id="iCSV">CSV (Excel)</button><button class="btn gold" id="iPDF2">${WL('Prezentare PDF', 'Presentation PDF')}</button></div>`, true);
 const M = $('#modal'); M.querySelectorAll('[data-pk]').forEach(e => e.onchange = () => { const k = e.dataset.pk, v = Math.max(0, +e.value || 0); if (k === 'paint') IS.fin.paint = v; else if (k.startsWith('fp:')) { const R = IS.rooms.find(r => r.id === k.slice(3)); if (R) R.fp = v; } iSave(); iListModal(); iTotals(); });
 stBindFields(M.querySelector('.stgrid'), IS.fin, () => { IS.fin.coats = stClamp(Math.round(IS.fin.coats), 1, 4); IS.fin.cov = stClamp(IS.fin.cov, 4, 20); iSave(); iListModal(); iTotals(); }, ['cov', 'coats']);
 $('#iCSV').onclick = () => stCSV(`Atelia_${WL('lista_cumparaturi', 'shopping_list')}.csv`, rows); $('#iPDF2').onclick = () => iPDF().catch(e => toast(e.message)); }
async function iPDF() {
 toast(WL('Pregătesc prezentarea…', 'Preparing the presentation…')); const imgs = [], keep = IS.cur, keepV = IV, keepSel = ISel; ISel = null;
 for (let i = 0; i < IS.rooms.length; i++) { IS.cur = i; const R = iRoom();
  const host = document.createElement('div'); host.style.cssText = 'position:fixed;left:-3000px;top:0;width:1400px;height:900px'; document.body.appendChild(host);
  const v = stViewer(host), save = I3; I3 = v; i3Build(); v.frame(R.W / 2000, .9, R.L / 2000, Math.max(R.W, R.L) / 1000 * 1.2 + 1.4); imgs.push({c: v.snap(1400, 900), t: `${R.name} — 3D`}); v.dispose(); host.remove(); I3 = save;
  const pc = document.createElement('canvas'); pc.width = 2100; pc.height = 1500; pc._dpr = 2.1; iDraw(pc, true); imgs.push({c: pc, t: `${R.name} — ${WL('plan', 'plan')} (${fmtN(R.W / 1000, 2)} × ${fmtN(R.L / 1000, 2)} m)`});
  const sw = document.createElement('canvas'); sw.width = 1400; sw.height = 160; const x = sw.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, 1400, 160); const cols = [R.wall, R.fc, ...new Set(R.items.map(i => i.col))].slice(0, 9);
  cols.forEach((c, j) => { x.fillStyle = c; x.fillRect(10 + j * 152, 10, 140, 110); x.strokeStyle = '#ddd'; x.strokeRect(10 + j * 152, 10, 140, 110); x.fillStyle = '#555'; x.font = '600 20px Inter,Arial'; x.fillText(j === 0 ? WL('Pereți', 'Walls') : j === 1 ? WL('Podea', 'Floor') : c, 14 + j * 152, 148); });
  imgs.push({c: sw, t: WL('Paletă de culori', 'Colour palette')}); }
 IS.cur = keep; IV = keepV; ISel = keepSel; iRefresh();
 await stPDF(IS.name, IS.name, `${WL('Stil', 'Style')}: ${STYLES[IS.style].n} · ${IS.rooms.length} ${WL('camere', 'rooms')}`, imgs, iRows(), [WL('Culorile din imagini sunt orientative; verifică mostrele reale de vopsea și materiale înainte de comandă.', 'Colours on screen are indicative; check real paint and material samples before ordering.')]);
}
stRegister('int', {after: 'win', ic: '🛋️', n: WL('Design interior', 'Interior design'), d: WL('Camere 3D, mobilier, culori, listă cumpărături', '3D rooms, furniture, colours, shopping list'), open: iOpen, close: iClose,
 convert: f => { const s = stLoad('atelia.int', iDef); s.fin.paint = r2(s.fin.paint * f); s.rooms.forEach(R => { R.fp = r2(R.fp * f); R.items.forEach(i => i.p = r2(i.p * f)); }); stSave('atelia.int', s); if (IS) IS = s; }});
