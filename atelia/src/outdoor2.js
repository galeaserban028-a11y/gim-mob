/* ============ Exterior — nivel profesional (extensie) ============
   Lucrări noi: pavaj / alee (pavele, borduri, nisip, balast) și gazon cu irigații.
   Cantitățile ies în unități reale (m², tone, buc), apoi intră în ofertă. */
Object.assign(OT, {pave: {n: WL('Pavaj / alee', 'Paving / path'), ic: '🧱'}, lawn: {n: WL('Gazon + irigații', 'Lawn + irrigation'), ic: '🌱'}});
const OP_NEW = {pav6: 55, pav8: 68, bord: 28, sand: 120, gravel: 95, geo: 4.5, lPave: 60, sod: 22, seed: 70, soil: 160, spr: 45, pe: 6, valve: 650, lLawn: 18, lIrr: 35};
Object.assign(OP_DEF, OP_NEW);
Object.assign(OP_N, {
 pav6: [WL('Pavele 6 cm (pietonal)', 'Pavers 6 cm (pedestrian)'), 'm²'], pav8: [WL('Pavele 8 cm (carosabil)', 'Pavers 8 cm (driveway)'), 'm²'],
 bord: [WL('Bordură 100×20×8 cm', 'Kerb 100×20×8 cm'), WL('buc', 'pcs')], sand: [WL('Nisip pentru pat (pozare)', 'Bedding sand'), 't'], gravel: [WL('Balast / piatră spartă fundație', 'Sub-base gravel'), 't'],
 geo: [WL('Geotextil', 'Geotextile'), 'm²'], lPave: [WL('Manoperă pavaj (excavare, compactare, pozare)', 'Labour: paving'), 'm²'],
 sod: [WL('Gazon rulou', 'Turf rolls'), 'm²'], seed: [WL('Semințe gazon', 'Grass seed'), 'kg'], soil: [WL('Pământ vegetal', 'Topsoil'), 'm³'],
 spr: [WL('Aspersor / duză irigații', 'Sprinkler head'), WL('buc', 'pcs')], pe: [WL('Țeavă PE irigații 25 mm', 'PE irrigation pipe 25 mm'), 'm'], valve: [WL('Programator + electrovalve', 'Controller + valves'), WL('set', 'set')],
 lLawn: [WL('Manoperă gazon (nivelare, așternere)', 'Labour: lawn'), 'm²'], lIrr: [WL('Manoperă irigații', 'Labour: irrigation'), 'm²']
});
{ const _eLoad = eLoad; eLoad = function () { _eLoad(); for (const k in OP_NEW) if (ES.p[k] == null) ES.p[k] = r2(OP_NEW[k] * DEF_F()); }; }
{ const _eNew = eNew;
  eNew = function (t) {
   if (t === 'pave') return {id: nid(), t, name: WL('Curte pavată', 'Paved yard'), L: 8000, W: 4000, kind: 'pav8', border: true, col: '#8d8a84'};
   if (t === 'lawn') return {id: nid(), t, name: WL('Gazon', 'Lawn'), L: 10000, W: 6000, kind: 'sod', irrig: true, col: '#5f8f45'};
   return _eNew(t);
  }; }
{ const _eCalc = eCalc;
  eCalc = function (it) {
   if (it.t !== 'pave' && it.t !== 'lawn') return _eCalc(it);
   const p = ES.p, rows = [], g = it.name, M = v => v / 1000, A = M(it.L) * M(it.W), P = 2 * (M(it.L) + M(it.W));
   const add = (k, q, note) => { if (q > 0) rows.push({g, n: OP_N[k][0], q: Math.round(q * 100) / 100, u: OP_N[k][1], pu: p[k] != null ? p[k] : OP_NEW[k], pk: k, note}); };
   if (it.t === 'pave') { const car = it.kind === 'pav8', base = car ? .25 : .15;
    add(it.kind, Math.ceil(A * 1.05 * 10) / 10, WL(`${fmtN(A, 1)} m² + 5% tăieturi`, `${fmtN(A, 1)} m² + 5% cuts`));
    if (it.border) add('bord', Math.ceil(P), WL(`${fmtN(P, 1)} m perimetru`, `${fmtN(P, 1)} m perimeter`));
    add('sand', Math.ceil(A * .04 * 1.6 * 10) / 10, WL('strat 4 cm', '4 cm layer')); add('gravel', Math.ceil(A * base * 1.9 * 10) / 10, WL(`strat ${base * 100} cm compactat`, `${base * 100} cm compacted`));
    add('geo', Math.ceil(A * 1.1)); add('lPave', A); }
   else { if (it.kind === 'sod') add('sod', Math.ceil(A * 1.03)); else add('seed', Math.ceil(A * .035 * 10) / 10, WL('~35 g/m²', '~35 g/m²'));
    add('soil', Math.ceil(A * .05 * 10) / 10, WL('strat 5 cm', '5 cm layer')); add('lLawn', A);
    if (it.irrig) { add('spr', Math.ceil(A / 15), WL('1 la ~15 m²', '1 per ~15 m²')); add('pe', Math.ceil(A * .45 + 15)); add('valve', 1); add('lIrr', A); } }
   return rows;
  }; }
{ const _eEditor = eEditor;
  eEditor = function (it) {
   if (it.t !== 'pave' && it.t !== 'lawn') return _eEditor(it);
   const f = [stTxt('name', WL('Nume', 'Name'), it.name), stNum('L', WL('Lungime (mm)', 'Length (mm)'), it.L), stNum('W', WL('Lățime (mm)', 'Width (mm)'), it.W)];
   if (it.t === 'pave') f.push(stSel('kind', WL('Tip', 'Type'), it.kind, {pav6: OP_N.pav6[0], pav8: OP_N.pav8[0]}), stChk('border', WL('Borduri pe margine', 'Kerbs on the edge'), it.border));
   else f.push(stSel('kind', WL('Gazon', 'Lawn'), it.kind, {sod: WL('Rulou (gata crescut)', 'Turf rolls'), seed: WL('Semănat', 'Seeded')}), stChk('irrig', WL('Irigații automate', 'Automatic irrigation'), it.irrig));
   const A = it.L * it.W / 1e6, warn = it.t === 'pave' && it.kind === 'pav6' && /parcare|auto|mașin|drive/i.test(it.name) ? [WL('Pentru mașini folosește pavele de 8 cm', 'Use 8 cm pavers for vehicles')] : [];
   return `<div class="sth">${OT[it.t].ic} ${esc(OT[it.t].n)}</div><div class="stgrid" id="eEd">${f.join('')}<label class="pf"><span>${WL('Culoare', 'Colour')}</span><input type="color" class="inp" data-col value="${it.col}" style="height:40px;padding:2px"></label></div>
    <div class="stkpi"><div><b>${fmtN(A, 1)} m²</b><small>${WL('suprafață', 'area')}</small></div></div>${warn.map(w => `<div class="stwarn">${esc(w)}</div>`).join('')}<div class="ckbtns" style="margin-top:10px"><button class="ckb" id="eDel">${WL('Șterge', 'Delete')}</button></div>`;
  }; }
{ const _e3 = e3Build;
  e3Build = function () {
   if (!E3) return _e3();
   const all = ES.items, extra = all.filter(i => i.t === 'pave' || i.t === 'lawn');
   ES.items = all.filter(i => !extra.includes(i));
   let out; try { out = _e3(); } finally { ES.items = all; }
   if (!extra.length) return out;
   const g = E3.group, M = v => v / 1000; let ox = out ? out.cx * 2 : 0;
   for (const it of extra) { const ig = new THREE.Group(); g.add(ig); const L = M(it.L), W = M(it.W);
    if (it.t === 'pave') { const tex = stTex('tilebig', it.col); tex.repeat.set(L / .4, W / .4); stBox(ig, L, .06, W, L / 2, .03, W / 2, stMat('#ffffff', {map: tex, roughness: .9}));
     if (it.border) for (const [w, d, x, z] of [[L + .16, .08, L / 2, -.04], [L + .16, .08, L / 2, W + .04], [.08, W, -.04, W / 2], [.08, W, L + .04, W / 2]]) stBox(ig, w, .1, d, x, .05, z, stMat('#a9a59c'));
    } else { stBox(ig, L, .03, W, L / 2, .015, W / 2, stMat(it.col, {roughness: 1}));
     if (it.irrig) for (let x = 2; x < L; x += 4) for (let z = 2; z < W; z += 4) stCyl(ig, .03, .03, .08, x, .07, z, stMat('#2b2b2b'), 8); }
    ig.position.x = ox; if (it.id === ESel) { const bb = new THREE.Box3().setFromObject(ig); g.add(new THREE.Box3Helper(bb, 0xc9a55a)); } ox += L + 1.5; }
   E3.req(); return {cx: ox / 2, span: Math.max(6, ox)};
  }; }
