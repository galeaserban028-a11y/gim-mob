/* ================== DOMENIUL 4: ARHITECTURĂ & PLANURI (Atelia) ==================
   Camere dreptunghiulare așezate pe plan (se lipesc singure lângă vecine, cu peretele interior între ele),
   pereți exteriori/interiori detectați automat, uși și ferestre, cote, suprafețe utile și construite,
   3D extrudat, export DXF (CAD) și PDF; o cameră se trimite direct în Design interior sau în Renovări. */
const ART = {liv: [WL('Living', 'Living room'), '#d9c7a8'], dor: [WL('Dormitor', 'Bedroom'), '#c9d4c0'], buc: [WL('Bucătărie', 'Kitchen'), '#e2cfa0'], baie: [WL('Baie', 'Bathroom'), '#b9d1dd'],
 hol: [WL('Hol', 'Hall'), '#d8d3c8'], bir: [WL('Birou', 'Office'), '#cfc6dc'], dres: [WL('Dressing / debara', 'Storage'), '#ddd2c4'], teh: [WL('Cameră tehnică', 'Utility room'), '#c8c8c8'], bal: [WL('Balcon / terasă', 'Balcony / terrace'), '#e6e1d6']};
const ATPL = {
 gars: {n: WL('Garsonieră', 'Studio flat'), r: [['liv', 0, 0, 4200, 4600], ['buc', 4320, 0, 2400, 2800], ['baie', 4320, 2920, 2400, 1680], ['hol', 0, 4720, 6720, 1400]]},
 ap2: {n: WL('Apartament 2 camere', '2-room flat'), r: [['liv', 0, 0, 4600, 4200], ['dor', 4720, 0, 3600, 4200], ['buc', 0, 4320, 3000, 2800], ['hol', 3120, 4320, 2400, 2800], ['baie', 5640, 4320, 2680, 2800]]},
 casa: {n: WL('Casă parter, 3 dormitoare', 'Bungalow, 3 bedrooms'), r: [['liv', 0, 0, 6000, 5000], ['buc', 6120, 0, 3600, 3400], ['dor', 0, 5120, 3800, 3600], ['dor', 3920, 5120, 2080, 3600], ['hol', 6120, 3520, 3600, 1600], ['dor', 7440, 5240, 2280, 3480], ['baie', 6120, 5240, 1200, 3480], ['teh', 9840, 0, 1800, 3400]]}};
let AS = null, ASel = null, AV = '2d', A3 = null;
const aDef = () => ({name: WL('Plan — proiect nou', 'Floor plan — new project'), ext: 300, int: 120, H: 2700, rooms: [], ops: []});
function aLoad() { AS = stLoad('atelia.arh', aDef); if (!AS.rooms.length) aTemplate('ap2'); }
function aSave() { stSave('atelia.arh', AS); }
function aTemplate(k) { const t = ATPL[k]; AS.rooms = t.r.map(([ty, x, y, w, l]) => ({id: nid(), ty, name: ART[ty][0], x, y, w, l})); AS.ops = [];
 const R = AS.rooms; const add = (i, side, kind, off, w) => R[i] && AS.ops.push({id: nid(), room: R[i].id, side, kind, off, w, h: kind === 'door' ? 2100 : 1400, sill: kind === 'door' ? 0 : 900});
 add(0, 'N', 'win', 900, 1800); if (R[1]) add(1, 'N', 'win', 900, 1400); if (R[2]) add(2, k === 'casa' ? 'S' : 'W', 'win', 600, 1200);
 R.forEach((r, i) => { if (r.ty !== 'hol' && r.ty !== 'liv') { for (const ty of ['hol', 'liv']) { const h = R.find(q => q.ty === ty); const s = h && aSharedSide(r, h); if (s) { add(i, s.side, 'door', Math.max(100, s.from + 150), 800); break; } } } });
 const h = R.find(q => q.ty === 'hol'), li = R.find(q => q.ty === 'liv'); if (h && li) { const s = aSharedSide(li, h); if (s) AS.ops.push({id: nid(), room: li.id, side: s.side, kind: 'door', off: Math.max(100, s.from + 200), w: 900, h: 2100, sill: 0}); }
 if (h) { const ex = ['W', 'S', 'E', 'N'].find(sd => aEdgeKind(h, sd) === 'ext'); if (ex) AS.ops.push({id: nid(), room: h.id, side: ex, kind: 'door', off: 300, w: 1000, h: 2150, sill: 0}); }
 ASel = null; }
/* vecinătăți */
function aSharedSide(a, b) { const t = AS.int, tol = 60;
 const ov = (a1, a2, b1, b2) => [Math.max(a1, b1), Math.min(a2, b2)];
 const chk = (gap, side, rng, base) => { if (Math.abs(gap - t) <= tol && rng[1] - rng[0] > 300) return {side, from: rng[0] - base, to: rng[1] - base}; return null; };
 return chk(b.x - (a.x + a.w), 'E', ov(a.y, a.y + a.l, b.y, b.y + b.l), a.y) || chk(a.x - (b.x + b.w), 'W', ov(a.y, a.y + a.l, b.y, b.y + b.l), a.y)
  || chk(b.y - (a.y + a.l), 'S', ov(a.x, a.x + a.w, b.x, b.x + b.w), a.x) || chk(a.y - (b.y + b.l), 'N', ov(a.x, a.x + a.w, b.x, b.x + b.w), a.x); }
function aEdgeKind(r, side) { const len = side === 'N' || side === 'S' ? r.w : r.l; let cov = 0;
 for (const o of AS.rooms) { if (o === r) continue; const s = aSharedSide(r, o); if (s && s.side === side) cov += s.to - s.from; } return cov > len * .5 ? 'int' : 'ext'; }
function aThick(r, side) { return aEdgeKind(r, side) === 'ext' ? AS.ext : AS.int / 2; }
function aStats() {
 let util = 0, built = 0, extLen = 0, intLen = 0, opExt = 0; const H = AS.H / 1000;
 for (const r of AS.rooms) { util += r.w * r.l / 1e6; const tN = aThick(r, 'N'), tS = aThick(r, 'S'), tW = aThick(r, 'W'), tE = aThick(r, 'E');
  built += (r.w + tW + tE) * (r.l + tN + tS) / 1e6;
  for (const [sd, L] of [['N', r.w], ['S', r.w], ['W', r.l], ['E', r.l]]) { if (aEdgeKind(r, sd) === 'ext') extLen += (L + AS.ext) / 1000; else intLen += L / 2000; } }
 for (const o of AS.ops) { const r = AS.rooms.find(q => q.id === o.room); if (r && aEdgeKind(r, o.side) === 'ext') opExt += o.w * o.h / 1e6; }
 return {util, built, extLen, intLen, extArea: Math.max(0, extLen * H - opExt), intArea: intLen * H, vol: util * H, opExt};
}
function aChecks() {
 const out = [];
 for (let i = 0; i < AS.rooms.length; i++) for (let j = i + 1; j < AS.rooms.length; j++) { const a = AS.rooms[i], b = AS.rooms[j];
  if (a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.l && b.y < a.y + a.l) out.push(['err', WL(`${a.name} și ${b.name} se suprapun`, `${a.name} and ${b.name} overlap`)]); }
 for (const r of AS.rooms) { const A = r.w * r.l / 1e6, ops = AS.ops.filter(o => o.room === r.id || aOpOther(o) === r);
  if (!ops.some(o => o.kind === 'door')) out.push(['warn', WL(`${r.name}: nu are ușă`, `${r.name}: has no door`)]);
  if (['liv', 'dor', 'bir', 'buc'].includes(r.ty)) { const glass = AS.ops.filter(o => o.room === r.id && o.kind === 'win').reduce((a, o) => a + o.w * o.h / 1e6, 0);
   if (glass < A / 8) out.push(['warn', WL(`${r.name}: ferestre ${fmtN(glass, 1)} m² — sub 1/8 din podea (${fmtN(A / 8, 1)} m²), lumină naturală slabă`, `${r.name}: windows ${fmtN(glass, 1)} m² — under 1/8 of the floor (${fmtN(A / 8, 1)} m²), poor daylight`)]); }
  if (r.ty === 'dor' && A < 8) out.push(['warn', WL(`${r.name}: ${fmtN(A, 1)} m² e foarte mic pentru un dormitor — verifică normele locale`, `${r.name}: ${fmtN(A, 1)} m² is very small for a bedroom — check local regulations`)]);
  if (Math.min(r.w, r.l) < 900 && r.ty !== 'dres') out.push(['warn', WL(`${r.name}: sub 90 cm lățime`, `${r.name}: narrower than 90 cm`)]); }
 if (AS.H < 2500) out.push(['warn', WL('Înălțimea liberă e sub 2,50 m — verifică normele locale', 'Clear height is under 2.50 m — check local regulations')]);
 for (const o of AS.ops) { const r = AS.rooms.find(q => q.id === o.room); if (!r) continue; const L = o.side === 'N' || o.side === 'S' ? r.w : r.l; if (o.off < 0 || o.off + o.w > L) out.push(['err', WL(`O ${o.kind === 'door' ? 'ușă' : 'fereastră'} din ${r.name} iese din perete`, `A ${o.kind === 'door' ? 'door' : 'window'} in ${r.name} runs past the wall`)]); }
 if (!out.length) out.push(['ok', WL('Plan coerent: fără suprapuneri, toate camerele au ușă și lumină suficientă', 'Consistent plan: no overlaps, every room has a door and enough daylight')]);
 return out;
}
function aOpOther(o) { const r = AS.rooms.find(q => q.id === o.room); if (!r) return null; for (const b of AS.rooms) { if (b === r) continue; const s = aSharedSide(r, b); if (s && s.side === o.side && o.off >= s.from - 50 && o.off + o.w <= s.to + 50) return b; } return null; }
/* desen plan */
function aDraw(cv, light) {
 const dpr = cv._dpr || 1, x = cv.getContext('2d'); x.setTransform(dpr, 0, 0, dpr, 0, 0); const Wc = cv.width / dpr, Hc = cv.height / dpr;
 x.fillStyle = light ? '#fff' : '#121417'; x.fillRect(0, 0, Wc, Hc); if (!AS.rooms.length) return;
 const minX = Math.min(...AS.rooms.map(r => r.x)) - AS.ext, minY = Math.min(...AS.rooms.map(r => r.y)) - AS.ext, maxX = Math.max(...AS.rooms.map(r => r.x + r.w)) + AS.ext, maxY = Math.max(...AS.rooms.map(r => r.y + r.l)) + AS.ext;
 const pad = Math.max(60, Math.min(90, Wc * .08)), k = Math.min((Wc - 2 * pad) / (maxX - minX), (Hc - 2 * pad) / (maxY - minY)), ox = (Wc - (maxX - minX) * k) / 2 - minX * k, oy = (Hc - (maxY - minY) * k) / 2 - minY * k;
 cv._t = {k, ox, oy}; const P = (X, Y) => [ox + X * k, oy + Y * k];
 const wallC = light ? '#2b2b2b' : '#d9d4ca';
 for (const r of AS.rooms) { const [a, b] = P(r.x, r.y); x.fillStyle = light ? ART[r.ty][1] + '55' : ART[r.ty][1] + '22'; x.fillRect(a, b, r.w * k, r.l * k); }
 for (const r of AS.rooms) { const t = s => aThick(r, s) * k, [a, b] = P(r.x, r.y), w = r.w * k, l = r.l * k; x.fillStyle = wallC;
  x.fillRect(a - t('W'), b - t('N'), w + t('W') + t('E'), t('N')); x.fillRect(a - t('W'), b + l, w + t('W') + t('E'), t('S')); x.fillRect(a - t('W'), b, t('W'), l); x.fillRect(a + w, b, t('E'), l); }
 for (const o of AS.ops) { const r = AS.rooms.find(q => q.id === o.room); if (!r) continue; const ext = aEdgeKind(r, o.side) === 'ext', t = (ext ? AS.ext : AS.int) * k, bk = light ? '#fff' : '#121417';
  let rect, hinge; const s = o.off * k, L = o.w * k, [a, b] = P(r.x, r.y);
  if (o.side === 'N') rect = [a + s, b - t, L, t]; else if (o.side === 'S') rect = [a + s, b + r.l * k, L, t]; else if (o.side === 'W') rect = [a - t, b + s, t, L]; else rect = [a + r.w * k, b + s, t, L];
  x.fillStyle = bk; x.fillRect(...rect);
  if (o.kind === 'win') { x.strokeStyle = '#4f93c9'; x.lineWidth = 1.5; x.strokeRect(...rect); x.beginPath(); if (o.side === 'N' || o.side === 'S') { x.moveTo(rect[0], rect[1] + t / 2); x.lineTo(rect[0] + L, rect[1] + t / 2); } else { x.moveTo(rect[0] + t / 2, rect[1]); x.lineTo(rect[0] + t / 2, rect[1] + L); } x.stroke(); }
  else { x.strokeStyle = light ? '#444' : '#c9a55a'; x.lineWidth = 1.2; x.beginPath();
   if (o.side === 'N') { hinge = [a + s, b]; x.moveTo(...hinge); x.lineTo(hinge[0], hinge[1] + L); x.arc(hinge[0], hinge[1], L, Math.PI / 2, 0, true); }
   else if (o.side === 'S') { hinge = [a + s, b + r.l * k]; x.moveTo(...hinge); x.lineTo(hinge[0], hinge[1] - L); x.arc(hinge[0], hinge[1], L, -Math.PI / 2, 0); }
   else if (o.side === 'W') { hinge = [a, b + s]; x.moveTo(...hinge); x.lineTo(hinge[0] + L, hinge[1]); x.arc(hinge[0], hinge[1], L, 0, Math.PI / 2); }
   else { hinge = [a + r.w * k, b + s]; x.moveTo(...hinge); x.lineTo(hinge[0] - L, hinge[1]); x.arc(hinge[0], hinge[1], L, Math.PI, Math.PI / 2, true); } x.stroke(); } }
 for (const r of AS.rooms) { const [cx, cy] = P(r.x + r.w / 2, r.y + r.l / 2), sel = r.id === ASel; x.textAlign = 'center'; x.textBaseline = 'middle';
  const fs = Math.max(10, Math.min(15, Math.min(r.w, r.l) * k / 7)); x.fillStyle = light ? '#1a1a1a' : '#f0ece4'; x.font = `700 ${fs}px Inter,Arial`; x.fillText(r.name, cx, cy - fs * .8);
  x.font = `500 ${fs * .9}px Inter,Arial`; x.fillStyle = light ? '#555' : '#bdb6a8'; x.fillText(`${fmtN(r.w * r.l / 1e6, 2)} m²`, cx, cy + fs * .4); x.fillText(`${fmtN(r.w / 1000, 2)} × ${fmtN(r.l / 1000, 2)}`, cx, cy + fs * 1.5);
  if (sel) { const [a, b] = P(r.x, r.y); x.strokeStyle = '#c9a55a'; x.lineWidth = 3; x.setLineDash([8, 5]); x.strokeRect(a + 3, b + 3, r.w * k - 6, r.l * k - 6); x.setLineDash([]); } }
 x.fillStyle = light ? '#222' : '#ddd'; stDim(x, ...P(minX, minY), ...P(maxX, minY), `${fmtN((maxX - minX) / 10, 0)} cm`, -26, 12); stDim(x, ...P(minX, maxY), ...P(minX, minY), `${fmtN((maxY - minY) / 10, 0)} cm`, -26, 12);
 x.strokeStyle = light ? '#999' : '#666'; x.lineWidth = 1; const nx = Wc - 34, ny = 40; x.beginPath(); x.moveTo(nx, ny - 18); x.lineTo(nx - 8, ny + 8); x.lineTo(nx, ny + 3); x.lineTo(nx + 8, ny + 8); x.closePath(); x.stroke(); x.fillStyle = light ? '#555' : '#aaa'; x.font = '700 11px Inter,Arial'; x.textAlign = 'center'; x.fillText('N', nx, ny + 22); x.textAlign = 'start';
}
function a2DBind(cv) {
 let drag = null; const toW = e => { const r = cv.getBoundingClientRect(), t = cv._t; return [(e.clientX - r.left - t.ox) / t.k, (e.clientY - r.top - t.oy) / t.k]; };
 cv.onpointerdown = e => { const [X, Y] = toW(e), r = AS.rooms.slice().reverse().find(q => X >= q.x && X <= q.x + q.w && Y >= q.y && Y <= q.y + q.l); ASel = r ? r.id : null; if (r) { drag = {r, dx: X - r.x, dy: Y - r.y, m: 0}; cv.setPointerCapture(e.pointerId); } aRefresh(); };
 cv.onpointermove = e => { if (!drag) return; const [X, Y] = toW(e), r = drag.r; let nx = Math.round((X - drag.dx) / 10) * 10, ny = Math.round((Y - drag.dy) / 10) * 10;
  const sn = 250, t = AS.int; for (const o of AS.rooms) { if (o === r) continue;
   for (const [cand, tgt] of [[nx, o.x + o.w + t], [nx + r.w, o.x - t], [nx, o.x], [nx + r.w, o.x + o.w]]) if (Math.abs(cand - tgt) < sn) { nx += tgt - cand; break; }
   for (const [cand, tgt] of [[ny, o.y + o.l + t], [ny + r.l, o.y - t], [ny, o.y], [ny + r.l, o.y + o.l]]) if (Math.abs(cand - tgt) < sn) { ny += tgt - cand; break; } }
  r.x = nx; r.y = ny; drag.m = 1; aDraw(cv); };
 cv.onpointerup = () => { if (drag && drag.m) { aSave(); aRefresh(); } drag = null; };
}
/* 3D extrudat */
function a3Build() {
 if (!A3) return; A3.clear(); const g = A3.group, M = v => v / 1000, H = M(AS.H), wm = stMat('#efeae1', {roughness: .9}), fm = stMat('#f2f2f0'), gm = stMat('#bcd6e6', {transparent: true, opacity: .35, roughness: .05});
 for (const r of AS.rooms) { const f = new THREE.Mesh(new THREE.BoxGeometry(M(r.w), .03, M(r.l)), stMat(ART[r.ty][1], {roughness: .8})); f.position.set(M(r.x + r.w / 2), -.015, M(r.y + r.l / 2)); f.receiveShadow = true; g.add(f);
  for (const sd of ['N', 'S', 'W', 'E']) { const t = aThick(r, sd), ns = sd === 'N' || sd === 'S', len = ns ? r.w + aThick(r, 'W') + aThick(r, 'E') : r.l, base = ns ? r.x - aThick(r, 'W') : r.y;
   const c = sd === 'N' ? r.y - t / 2 : sd === 'S' ? r.y + r.l + t / 2 : sd === 'W' ? r.x - t / 2 : r.x + r.w + t / 2; const shift = ns ? aThick(r, 'W') : 0;
   const ops = AS.ops.filter(o => o.room === r.id && o.side === sd).sort((a, b) => a.off - b.off); let pos = 0;
   const seg = (s, e, y0, y1, mm = wm) => { if (e - s < 1 || y1 - y0 < 1) return; const mid = base + (s + e) / 2; if (ns) stBox(g, M(e - s), M(y1 - y0), M(t), M(mid), M((y0 + y1) / 2), M(c), mm); else stBox(g, M(t), M(y1 - y0), M(e - s), M(c), M((y0 + y1) / 2), M(mid), mm); };
   for (const o of ops) { const s = o.off + shift, e = s + o.w, top = Math.min(AS.H, o.sill + o.h); seg(pos, s, 0, AS.H); seg(s, e, 0, o.sill); seg(s, e, top, AS.H); if (o.kind === 'win') seg(s, e, o.sill, top, gm); pos = e; }
   seg(pos, len, 0, AS.H); } }
 for (const o of AS.ops.filter(o => o.kind === 'win')) void o; void fm;
 const xs = AS.rooms.flatMap(r => [r.x, r.x + r.w]), ys = AS.rooms.flatMap(r => [r.y, r.y + r.l]); const cx = M((Math.min(...xs) + Math.max(...xs)) / 2), cz = M((Math.min(...ys) + Math.max(...ys)) / 2), span = M(Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)));
 const gr = new THREE.Mesh(new THREE.PlaneGeometry(span * 3 + 10, span * 3 + 10), stMat('#2a2e33', {roughness: 1})); gr.rotation.x = -Math.PI / 2; gr.position.set(cx, -.04, cz); gr.receiveShadow = true; g.add(gr);
 A3.req(); return {cx, cz, span};
}
/* DXF (R12, doar ENTITIES — se deschide în AutoCAD, BricsCAD, LibreCAD, DraftSight) */
function aDXF() {
 const L = []; const ln = (x1, y1, x2, y2, lay, col) => L.push('0', 'LINE', '8', lay, '62', String(col), '10', fmtD(x1), '20', fmtD(-y1), '30', '0', '11', fmtD(x2), '21', fmtD(-y2), '31', '0');
 const tx = (x0, y0, h, s, lay) => L.push('0', 'TEXT', '8', lay, '62', '7', '10', fmtD(x0), '20', fmtD(-y0), '30', '0', '40', fmtD(h), '1', String(s).normalize('NFD').replace(/[̀-ͯ]/g, ''), '72', '1', '11', fmtD(x0), '21', fmtD(-y0), '31', '0');
 const rect = (x0, y0, w, h, lay, col) => { ln(x0, y0, x0 + w, y0, lay, col); ln(x0 + w, y0, x0 + w, y0 + h, lay, col); ln(x0 + w, y0 + h, x0, y0 + h, lay, col); ln(x0, y0 + h, x0, y0, lay, col); };
 for (const r of AS.rooms) { rect(r.x, r.y, r.w, r.l, 'PERETI_INTERIOR', 7); const tN = aThick(r, 'N'), tS = aThick(r, 'S'), tW = aThick(r, 'W'), tE = aThick(r, 'E');
  if (aEdgeKind(r, 'N') === 'ext') ln(r.x - tW, r.y - tN, r.x + r.w + tE, r.y - tN, 'PERETI_EXTERIOR', 7); if (aEdgeKind(r, 'S') === 'ext') ln(r.x - tW, r.y + r.l + tS, r.x + r.w + tE, r.y + r.l + tS, 'PERETI_EXTERIOR', 7);
  if (aEdgeKind(r, 'W') === 'ext') ln(r.x - tW, r.y - tN, r.x - tW, r.y + r.l + tS, 'PERETI_EXTERIOR', 7); if (aEdgeKind(r, 'E') === 'ext') ln(r.x + r.w + tE, r.y - tN, r.x + r.w + tE, r.y + r.l + tS, 'PERETI_EXTERIOR', 7);
  tx(r.x + r.w / 2, r.y + r.l / 2 - 150, 180, r.name, 'TEXTE'); tx(r.x + r.w / 2, r.y + r.l / 2 + 150, 140, `${fmtD(r.w * r.l / 1e6)} m2`, 'TEXTE'); tx(r.x + r.w / 2, r.y + r.l + 260, 110, `${r.w} x ${r.l}`, 'COTE'); }
 for (const o of AS.ops) { const r = AS.rooms.find(q => q.id === o.room); if (!r) continue; const t = aThick(r, o.side), col = o.kind === 'win' ? 5 : 2, lay = o.kind === 'win' ? 'FERESTRE' : 'USI';
  if (o.side === 'N') rect(r.x + o.off, r.y - t, o.w, t, lay, col); else if (o.side === 'S') rect(r.x + o.off, r.y + r.l, o.w, t, lay, col); else if (o.side === 'W') rect(r.x - t, r.y + o.off, t, o.w, lay, col); else rect(r.x + r.w, r.y + o.off, t, o.w, lay, col); }
 return ['0', 'SECTION', '2', 'ENTITIES', ...L, '0', 'ENDSEC', '0', 'EOF'].join('\r\n');
}
const fmtD = v => (Math.round(v * 100) / 100).toString();
/* interfață */
function aOpen(ov) { aLoad(); AV = LS.get('atelia.arhview') || '2d'; aRender(ov); }
function aClose() { if (A3) { A3.dispose(); A3 = null; } }
function aRefresh() { const ov = $('#stApp'); if (!ov || ov.hidden || ov.dataset.st !== 'arh') return; aSide(); aRight(); if (AV === '3d') a3Build(); else aDraw($('#aPlan')); }
function aRender(ov) {
 aClose(); const S0 = aStats();
 ov.innerHTML = stTop(WL('📐 Arhitectură & planuri', '📐 Architecture & plans'), AS.name, `<select class="inp" id="aTpl" style="height:38px;max-width:190px"><option value="">${WL('Pornește din șablon…', 'Start from template…')}</option>${Object.entries(ATPL).map(([k, t]) => `<option value="${k}">${esc(t.n)}</option>`).join('')}</select>
  <button class="ckb" id="aDXF">DXF (CAD)</button><button class="ckb" id="aCSV">${WL('Tabel suprafețe', 'Area table')}</button><button class="btn gold" id="aPDF">${WL('Plan PDF', 'Plan PDF')}</button>`, `${fmtN(S0.util, 1)} m² ${WL('utili', 'net')}`)
 + `<div class="stbody"><div class="stside" id="aSide"></div><div class="stmain"><div class="stview" id="aView"><div class="stvbar"><button class="ckb${AV === '2d' ? ' on' : ''}" data-v="2d">${WL('Plan 2D', '2D plan')}</button><button class="ckb${AV === '3d' ? ' on' : ''}" data-v="3d">3D</button></div>
  ${AV === '2d' ? `<canvas id="aPlan"></canvas><div class="sthint">${WL('Trage camerele: se lipesc singure de vecine, cu peretele interior între ele · pereții exteriori se îngroașă automat', 'Drag rooms: they snap to neighbours with the partition between them · external walls thicken automatically')}</div>` : ''}</div></div><div class="stright" id="aRight"></div></div>`;
 stBindTop(ov, v => { AS.name = v; aSave(); });
 $('#aTpl').onchange = e => { if (!e.target.value) return; aTemplate(e.target.value); aSave(); aRender(ov); };
 $('#aDXF').onclick = () => saveFile(`Atelia_${WL('plan', 'plan')}.dxf`, aDXF());
 $('#aCSV').onclick = () => stCSV(`Atelia_${WL('suprafete', 'areas')}.csv`, AS.rooms.map(r => ({g: WL('Camere', 'Rooms'), n: `${r.name} (${r.w}×${r.l} mm)`, q: r2(r.w * r.l / 1e6), u: 'm²', pu: 0, note: `${WL('perimetru', 'perimeter')} ${fmtN(2 * (r.w + r.l) / 1000, 2)} m`})));
 $('#aPDF').onclick = () => aPDF().catch(e => toast(e.message));
 ov.querySelectorAll('[data-v]').forEach(b => b.onclick = () => { AV = b.dataset.v; LS.set('atelia.arhview', AV); aRender(ov); });
 aSide(); aRight();
 if (AV === '3d') { A3 = stViewer($('#aView')); const f = a3Build(); A3.frame(f.cx, .5, f.cz, f.span * 1.15 + 3); } else { const cv = $('#aPlan'); stFit2D(cv, () => aDraw(cv)); a2DBind(cv); }
}
function aSide() { const el = $('#aSide'); if (!el) return; const S0 = aStats();
 el.innerHTML = `<div class="sth">${WL('Camere', 'Rooms')}</div><div class="stlist">${AS.rooms.map(r => `<button class="stitem${r.id === ASel ? ' on' : ''}" data-r="${r.id}"><span>${esc(r.name)}<small>${fmtN(r.w / 1000, 2)} × ${fmtN(r.l / 1000, 2)} m</small></span><b>${fmtN(r.w * r.l / 1e6, 1)} m²</b></button>`).join('')}</div>
 <select class="inp" id="aAdd"><option value="">+ ${WL('Adaugă cameră', 'Add room')}</option>${Object.entries(ART).map(([k, t]) => `<option value="${k}">${esc(t[0])}</option>`).join('')}</select>
 <div class="stkpi"><div><b>${fmtN(S0.util, 1)} m²</b><small>${WL('suprafață utilă', 'net floor area')}</small></div><div><b>${fmtN(S0.built, 1)} m²</b><small>${WL('suprafață construită (aprox.)', 'gross built area (approx.)')}</small></div>
 <div><b>${fmtN(S0.extArea, 1)} m²</b><small>${WL('pereți exteriori (fără goluri)', 'external walls (net of openings)')}</small></div><div><b>${fmtN(S0.intArea, 1)} m²</b><small>${WL('pereți interiori', 'partitions')}</small></div><div><b>${fmtN(S0.vol, 0)} m³</b><small>${WL('volum încălzit', 'heated volume')}</small></div><div><b>${fmtN(S0.extLen, 1)} m</b><small>${WL('lungime pereți ext.', 'external wall length')}</small></div></div>
 <div class="sth">${WL('Clădire', 'Building')}</div><div class="stgrid" id="aBld">${stNum('ext', WL('Perete exterior (mm)', 'External wall (mm)'), AS.ext)}${stNum('int', WL('Perete interior (mm)', 'Partition (mm)'), AS.int)}${stNum('H', WL('Înălțime liberă (mm)', 'Clear height (mm)'), AS.H)}</div>`;
 el.querySelectorAll('[data-r]').forEach(b => b.onclick = () => { ASel = b.dataset.r; aRefresh(); });
 $('#aAdd').onchange = e => { const t = e.target.value; if (!t) return; const xs = AS.rooms.map(r => r.x + r.w); const r = {id: nid(), ty: t, name: ART[t][0], x: (xs.length ? Math.max(...xs) : 0) + AS.int, y: 0, w: t === 'baie' ? 2200 : 3500, l: t === 'baie' ? 2400 : 3800}; AS.rooms.push(r); ASel = r.id; aSave(); aRender($('#stApp')); };
 stBindFields($('#aBld'), AS, () => { AS.ext = stClamp(AS.ext, 100, 800); AS.int = stClamp(AS.int, 50, 400); AS.H = stClamp(AS.H, 2000, 6000); aSave(); aRender($('#stApp')); }, ['ext', 'int', 'H']);
}
function aRight() { const el = $('#aRight'); if (!el) return; const r = AS.rooms.find(q => q.id === ASel), chk = aChecks();
 const checks = `<div class="sth">${WL('Verificări', 'Checks')}</div>${chk.map(([l, m]) => `<div class="stwarn ${l === 'err' ? 'err' : l === 'ok' ? 'ok' : ''}">${esc(m)}</div>`).join('')}`;
 if (!r) { el.innerHTML = `<div class="stnote">${WL('Atinge o cameră pe plan sau în listă ca s-o modifici, să-i pui uși și ferestre sau s-o trimiți în Design interior / Renovări.', 'Tap a room on the plan or in the list to edit it, add doors and windows, or send it to Interior design / Renovation.')}</div>${checks}`; return; }
 const ops = AS.ops.filter(o => o.room === r.id), sides = {N: WL('Sus (N)', 'Top (N)'), S: WL('Jos (S)', 'Bottom (S)'), W: WL('Stânga (V)', 'Left (W)'), E: WL('Dreapta (E)', 'Right (E)')};
 el.innerHTML = `<div class="sth">${WL('Camera selectată', 'Selected room')}</div><div class="stgrid">${stTxt('name', WL('Nume', 'Name'), r.name)}${stSel('ty', WL('Tip', 'Type'), r.ty, Object.fromEntries(Object.entries(ART).map(([k, t]) => [k, t[0]])))}
 ${stNum('w', WL('Lățime interior (mm)', 'Inner width (mm)'), r.w)}${stNum('l', WL('Lungime interior (mm)', 'Inner length (mm)'), r.l)}${stNum('x', 'X (mm)', r.x)}${stNum('y', 'Y (mm)', r.y)}</div>
 <div class="stkpi"><div><b>${fmtN(r.w * r.l / 1e6, 2)} m²</b><small>${WL('suprafață', 'area')}</small></div><div><b>${fmtN(2 * (r.w + r.l) / 1000, 2)} m</b><small>${WL('perimetru', 'perimeter')}</small></div></div>
 <div class="sth">${WL('Uși și ferestre', 'Doors & windows')}</div>${ops.map(o => `<div class="stcard"><div class="stgrid">${stSel('kind:' + o.id, WL('Tip', 'Type'), o.kind, {win: WL('Fereastră', 'Window'), door: WL('Ușă', 'Door')})}${stSel('side:' + o.id, WL('Perete', 'Wall'), o.side, sides)}
  ${stNum('off:' + o.id, WL('Din colț (mm)', 'From corner (mm)'), o.off)}${stNum('w:' + o.id, WL('Lățime (mm)', 'Width (mm)'), o.w)}${stNum('h:' + o.id, WL('Înălțime (mm)', 'Height (mm)'), o.h)}${o.kind === 'win' ? stNum('sill:' + o.id, WL('Parapet (mm)', 'Sill (mm)'), o.sill) : ''}</div><button class="ckb" data-delop="${o.id}" style="margin-top:6px">${WL('Șterge', 'Remove')}</button></div>`).join('')}
 <div class="ckbtns"><button class="ckb" data-addop="win">+ ${WL('Fereastră', 'Window')}</button><button class="ckb" data-addop="door">+ ${WL('Ușă', 'Door')}</button></div>
 <div class="sth">${WL('Mai departe', 'Next')}</div><div class="ckbtns" style="flex-wrap:wrap"><button class="btn gold" id="aToInt">🛋️ ${WL('Mobilează în Design interior', 'Furnish in Interior design')}</button><button class="ckb" id="aToRen">🧱 ${WL('Trimite în Renovări', 'Send to Renovation')}</button><button class="ckb" id="aDup">${WL('Duplică', 'Duplicate')}</button><button class="ckb" id="aDel">${WL('Șterge camera', 'Delete room')}</button></div>${checks}`;
 el.querySelectorAll('[data-f]').forEach(e => e.onchange = () => { const [k, oid] = e.dataset.f.split(':'), tgt = oid ? AS.ops.find(o => o.id === oid) : r; let v = e.value;
  if (['w', 'l', 'x', 'y', 'off', 'h', 'sill'].includes(k)) v = Math.round(+String(v).replace(',', '.') || 0); else v = cleanTxt(v);
  if (k === 'w' || k === 'l') v = stClamp(v, 600, 30000); if (k === 'ty') r.name = ART[v][0]; tgt[k] = v; if (tgt.kind === 'door') tgt.sill = 0; aSave(); aRender($('#stApp')); });
 el.querySelectorAll('[data-addop]').forEach(b => b.onclick = () => { const k = b.dataset.addop, ext = ['N', 'S', 'W', 'E'].find(s => aEdgeKind(r, s) === (k === 'win' ? 'ext' : 'int')) || 'N';
  AS.ops.push({id: nid(), room: r.id, side: ext, kind: k, off: 300, w: k === 'win' ? 1200 : 800, h: k === 'win' ? 1400 : 2100, sill: k === 'win' ? 900 : 0}); aSave(); aRender($('#stApp')); });
 el.querySelectorAll('[data-delop]').forEach(b => b.onclick = () => { AS.ops = AS.ops.filter(o => o.id !== b.dataset.delop); aSave(); aRender($('#stApp')); });
 $('#aDup').onclick = () => { const c = Object.assign({}, r, {id: nid(), x: r.x + r.w + AS.int}); AS.rooms.push(c); ASel = c.id; aSave(); aRender($('#stApp')); };
 $('#aDel').onclick = () => { AS.rooms = AS.rooms.filter(q => q !== r); AS.ops = AS.ops.filter(o => o.room !== r.id); ASel = null; aSave(); aRender($('#stApp')); };
 $('#aToInt').onclick = () => aSendInterior(r); $('#aToRen').onclick = () => aSendRenov([r]);
}
function aRoomOps(r) { return AS.ops.filter(o => o.room === r.id).map(o => ({id: nid(), side: o.side, kind: o.kind, off: o.off, w: o.w, h: o.h, sill: o.sill}))
 .concat(AS.ops.filter(o => o.room !== r.id && o.kind === 'door' && aOpOther(o) === r).map(o => { const src = AS.rooms.find(q => q.id === o.room), opp = {N: 'S', S: 'N', W: 'E', E: 'W'}[o.side];
  const off = opp === 'N' || opp === 'S' ? src.x + o.off - r.x : src.y + o.off - r.y; return {id: nid(), side: opp, kind: 'door', off, w: o.w, h: o.h, sill: 0}; })); }
function aSendInterior(r) {
 const s = stLoad('atelia.int', iDef), kind = {liv: 'living', dor: 'dormitor', bir: 'birou', buc: 'dining'}[r.ty] || 'living', st = STYLES[s.style] || STYLES.scand;
 const room = {id: nid(), name: r.name, kind, W: r.w, L: r.l, H: AS.H, wall: st.wall, floor: st.floor, fc: st.fc, fp: r2(FLOORS[st.floor].p * DEF_F()), items: [], open: aRoomOps(r)};
 const keep = IS; IS = s; iAutoFurnish(room); IS = keep; s.rooms.push(room); s.cur = s.rooms.length - 1; stSave('atelia.int', s);
 toast(WL(`${r.name} a ajuns în Design interior, deja mobilată — modific-o cum vrei`, `${r.name} is now in Interior design, already furnished`)); stOpen('int');
}
function aSendRenov(list) {
 const s = stLoad('atelia.ren', rDef);
 for (const r of list) { const ops = aRoomOps(r); s.rooms.push(rNewRoom({name: r.name, L: r.l, W: r.w, H: AS.H, op: r2(ops.reduce((a, o) => a + o.w * o.h / 1e6, 0)), wet: r.ty === 'baie' || r.ty === 'buc'})); }
 s.cur = s.rooms.length - 1; stSave('atelia.ren', s); toast(WL('Camerele au ajuns în Renovări, cu dimensiunile și golurile lor', 'Rooms sent to Renovation with their sizes and openings')); stOpen('ren');
}
async function aPDF() {
 const pc = document.createElement('canvas'); pc.width = 2400; pc.height = 1700; pc._dpr = 2.4; aDraw(pc, true);
 const host = document.createElement('div'); host.style.cssText = 'position:fixed;left:-3000px;top:0;width:1400px;height:900px'; document.body.appendChild(host);
 const keep = A3; A3 = stViewer(host); const f = a3Build(); A3.frame(f.cx, .5, f.cz, f.span * 1.1 + 3); const shot = A3.snap(1400, 900); A3.dispose(); host.remove(); A3 = keep;
 const S0 = aStats(), rows = AS.rooms.map(r => ({g: WL('Suprafețe', 'Areas'), n: `${r.name} — ${fmtN(r.w / 1000, 2)} × ${fmtN(r.l / 1000, 2)} m`, q: r2(r.w * r.l / 1e6), u: 'm²', pu: 0}));
 await stPDF(AS.name, AS.name, `${WL('Suprafață utilă', 'Net area')} ${fmtN(S0.util, 2)} m² · ${WL('construită ≈', 'built ≈')} ${fmtN(S0.built, 1)} m² · H ${fmtN(AS.H / 1000, 2)} m`, [{c: pc, t: WL('Plan parter — cote interioare în mm', 'Floor plan — inner dimensions in mm')}, {c: shot, t: '3D'}], rows,
  [WL(`Pereți exteriori ${AS.ext} mm, interiori ${AS.int} mm. Suprafața construită e calculată aproximativ, pe conturul camerelor plus pereți. Planul nu înlocuiește proiectul tehnic semnat de un arhitect autorizat.`, `External walls ${AS.ext} mm, partitions ${AS.int} mm. Built area is approximate (room outlines plus walls). This plan does not replace a technical design signed by a licensed architect.`)]);
}
stRegister('arh', {after: 'int', ic: '📐', n: WL('Arhitectură & planuri', 'Architecture & plans'), d: WL('Plan cotat, suprafețe, 3D, DXF pentru CAD', 'Dimensioned plan, areas, 3D, DXF for CAD'), open: aOpen, close: aClose});
