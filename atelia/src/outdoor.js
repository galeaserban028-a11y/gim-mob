/* ================== DOMENIUL 6: AMENAJĂRI EXTERIOARE (Atelia) ==================
   Terase (lemn / WPC), pergole și garduri: parametri simpli → 3D, listă de materiale
   în bucăți reale (plăci, grinzi, stâlpi, cleme, saci de beton) și ofertă. */
const OT = {deck: {n: WL('Terasă / deck', 'Deck'), ic: '🟫'}, perg: {n: WL('Pergolă', 'Pergola'), ic: '⛩️'}, fence: {n: WL('Gard', 'Fence'), ic: '🚧'}};
const OP_DEF = {wpc: 115, wood: 38, joist: 22, joistW: 34, clip: 1.6, screw: .35, pad: 9, trim: 45, post: 210, beam: 48, raft: 26, poly: 95, louv: 520, anchor: 65, stain: 75, panel: 260, board: 9, sheet: 185, rail: 24, cap: 12, conc: 32, gate: 1400,
 lDeck: 90, lPerg: 650, lFence: 75};
const OP_N = {wpc: [WL('Placă WPC 140×25, 4 m', 'WPC board 140×25, 4 m'), WL('buc', 'pcs')], wood: [WL('Placă lemn terasă 140×27', 'Timber deck board 140×27'), 'm'], joist: [WL('Grindă structură 40×60 (lemn tratat / WPC)', 'Joist 40×60'), 'm'],
 clip: [WL('Clemă de prindere', 'Hidden clip'), WL('buc', 'pcs')], screw: [WL('Șurub inox', 'Stainless screw'), WL('buc', 'pcs')], pad: [WL('Suport reglabil / plot', 'Adjustable pedestal'), WL('buc', 'pcs')], trim: [WL('Profil de capăt / bordură', 'Edge trim'), 'm'],
 post: [WL('Stâlp lemn lamelar 120×120, 3 m', 'Glulam post 120×120, 3 m'), WL('buc', 'pcs')], beam: [WL('Grindă lemn lamelar 80×200', 'Glulam beam 80×200'), 'm'], raft: [WL('Căprior 60×120', 'Rafter 60×120'), 'm'], poly: [WL('Policarbonat 10 mm + profile', 'Polycarbonate 10 mm + profiles'), 'm²'],
 louv: [WL('Sistem lamele reglabile', 'Adjustable louvre system'), 'm²'], anchor: [WL('Ancoră stâlp (piciorușe)', 'Post anchor'), WL('buc', 'pcs')], stain: [WL('Lazură / ulei exterior', 'Exterior stain / oil'), 'l'],
 panel: [WL('Panou gard', 'Fence panel'), WL('buc', 'pcs')], board: [WL('Șipcă gard 90×20', 'Fence board 90×20'), 'm'], sheet: [WL('Panou tablă cutată', 'Profiled steel panel'), WL('buc', 'pcs')], rail: [WL('Rigle orizontale', 'Horizontal rails'), 'm'], cap: [WL('Capac stâlp', 'Post cap'), WL('buc', 'pcs')],
 conc: [WL('Beton uscat, sac 40 kg', 'Post concrete, 40 kg bag'), WL('sac', 'bag')], gate: [WL('Poartă pietonală', 'Pedestrian gate'), WL('buc', 'pcs')], lDeck: [WL('Manoperă montaj terasă', 'Labour: deck'), 'm²'], lPerg: [WL('Manoperă montaj pergolă', 'Labour: pergola'), WL('buc', 'pcs')], lFence: [WL('Manoperă montaj gard', 'Labour: fence'), 'm']};
let ES = null, ESel = null, E3 = null;
const eDef = () => ({name: WL('Exterior — proiect nou', 'Outdoor — new project'), items: [], p: Object.fromEntries(Object.entries(OP_DEF).map(([k, v]) => [k, r2(v * DEF_F())])), markup: 15});
function eNew(t) { const id = nid();
 if (t === 'deck') return {id, t, name: WL('Terasă', 'Deck'), L: 5000, W: 3500, mat: 'wpc', h: 150, bw: 140, gap: 5, js: 400, col: '#8a6142'};
 if (t === 'perg') return {id, t, name: WL('Pergolă', 'Pergola'), L: 4000, W: 3500, H: 2500, roof: 'poly', ps: 3000, col: '#6b4a2f'};
 return {id, t, name: WL('Gard', 'Fence'), L: 12000, H: 1600, ps: 2000, kind: 'boards', gates: 1, col: '#4a4a48'}; }
function eLoad() { ES = stLoad('atelia.ext', eDef); ES.p = Object.assign(Object.fromEntries(Object.entries(OP_DEF).map(([k, v]) => [k, r2(v * DEF_F())])), ES.p || {}); if (!ES.items.length) { ES.items.push(eNew('deck'), Object.assign(eNew('perg'), {L: 4000, W: 3000})); } ESel = ESel || ES.items[0].id; }
function eSave() { stSave('atelia.ext', ES); }
function eCalc(it) {
 const p = ES.p, rows = [], g = it.name, add = (k, q, note) => { if (q > 0) rows.push({g, n: OP_N[k][0], q: Math.round(q * 100) / 100, u: OP_N[k][1], pu: p[k], pk: k, note}); }, M = v => v / 1000;
 if (it.t === 'deck') { const A = M(it.L) * M(it.W), rowsN = Math.ceil(it.W / (it.bw + it.gap)), joists = Math.ceil(it.L / it.js) + 1, cross = rowsN * joists;
  if (it.mat === 'wpc') add('wpc', Math.ceil(rowsN * Math.ceil(it.L / 4000) * 1.05), WL(`${rowsN} rânduri × ${fmtN(M(it.L), 2)} m`, `${rowsN} rows × ${fmtN(M(it.L), 2)} m`)); else add('wood', Math.ceil(rowsN * M(it.L) * 1.08), WL(`${rowsN} rânduri + 8%`, `${rowsN} rows + 8%`));
  add('joist', Math.ceil(joists * M(it.W) * 1.05), WL(`${joists} grinzi la ${it.js} mm`, `${joists} joists at ${it.js} mm`)); add(it.mat === 'wpc' ? 'clip' : 'screw', it.mat === 'wpc' ? cross : cross * 2);
  add('pad', joists * (Math.ceil(it.W / 600) + 1), WL('suport la ~60 cm pe fiecare grindă', 'a pedestal every ~60 cm per joist')); add('trim', Math.ceil(2 * (M(it.L) + M(it.W)) * 1.05)); if (it.mat === 'wood') add('stain', Math.ceil(A * 2 / 10));
  add('lDeck', A); }
 else if (it.t === 'perg') { const nL = Math.ceil(it.L / it.ps) + 1, posts = nL * 2, rafts = Math.ceil(it.L / 600) + 1, A = M(it.L) * M(it.W);
  add('post', posts); add('anchor', posts); add('beam', Math.ceil(2 * M(it.L + 400) * 10) / 10); add('raft', Math.ceil(rafts * M(it.W + 400) * 10) / 10, WL(`${rafts} căpriori la ~60 cm`, `${rafts} rafters at ~60 cm`));
  if (it.roof === 'poly') add('poly', Math.ceil(A * 1.05 * 10) / 10); if (it.roof === 'louv') add('louv', Math.ceil(A * 10) / 10);
  add('stain', Math.ceil((posts * .48 * M(it.H) + 2 * M(it.L) * .56 + rafts * M(it.W) * .36) * 2 / 10)); add('lPerg', 1); }
 else { const n = Math.max(1, Math.ceil((it.L - it.gates * 1000) / it.ps)), posts = n + 1 + it.gates;
  add('post', posts, WL(`${posts} stâlpi la ${fmtN(M(it.ps), 1)} m`, `${posts} posts at ${fmtN(M(it.ps), 1)} m`)); add('conc', posts * 2, WL('2 saci pe stâlp', '2 bags per post')); add('cap', posts);
  if (it.kind === 'panel') add('panel', n); else if (it.kind === 'sheet') add('sheet', n); else { const rowsB = Math.ceil(it.H / 110); add('board', Math.ceil(rowsB * M(it.L - it.gates * 1000) * 1.05), WL(`${rowsB} șipci pe înălțime`, `${rowsB} boards high`)); add('rail', Math.ceil(2 * M(it.L))); }
  add('gate', it.gates); add('lFence', M(it.L)); }
 return rows;
}
const eAll = () => ES.items.flatMap(eCalc);
/* 3D */
function e3Build() {
 if (!E3) return; E3.clear(); const g = E3.group, M = v => v / 1000; let ox = 0; const grass = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), stMat('#55704a', {roughness: 1})); grass.rotation.x = -Math.PI / 2; grass.receiveShadow = true; g.add(grass);
 const spans = [];
 for (const it of ES.items) { const ig = new THREE.Group(); g.add(ig); const mat = stMat(it.col, {roughness: .75}), dark = stMat(new THREE.Color(it.col).offsetHSL(0, 0, -.1));
  if (it.t === 'deck') { const h = M(it.h), L = M(it.L), W = M(it.W), bw = M(it.bw), gp = M(it.gap); const tex = stTex('deck', it.col); tex.repeat.set(L / 2, W / (bw * 4 + gp * 4));
   const js = Math.ceil(it.L / it.js) + 1; for (let i = 0; i < js; i++) stBox(ig, .04, h - .03, W, Math.min(L - .02, i * M(it.js)) + .02, (h - .03) / 2, W / 2, dark);
   const rowsN = Math.ceil(it.W / (it.bw + it.gap)); for (let r = 0; r < rowsN; r++) stBox(ig, L, .025, Math.min(bw, W - r * (bw + gp)), L / 2, h - .0125, r * (bw + gp) + bw / 2, mat);
   stBox(ig, L, h, .02, L / 2, h / 2, W + .01, dark); spans.push([ox, L, W]); ig.position.x = ox; ox += L + 1.5; }
  else if (it.t === 'perg') { const L = M(it.L), W = M(it.W), H = M(it.H), nL = Math.ceil(it.L / it.ps) + 1;
   for (let i = 0; i < nL; i++) for (const z of [.06, W - .06]) stBox(ig, .12, H, .12, .06 + (L - .12) * i / (nL - 1), H / 2, z, mat);
   for (const z of [.06, W - .06]) stBox(ig, L + .4, .2, .08, L / 2, H + .1, z, mat);
   const rf = Math.ceil(it.L / 600) + 1; for (let i = 0; i < rf; i++) stBox(ig, .06, .12, W + .4, (L) * i / (rf - 1), H + .26, W / 2, dark);
   if (it.roof === 'poly') stBox(ig, L + .2, .012, W + .3, L / 2, H + .33, W / 2, stMat('#dfe8ec', {transparent: true, opacity: .45, roughness: .1}));
   if (it.roof === 'louv') { const n = Math.ceil(W / .2); for (let i = 0; i < n; i++) { const b = stBox(ig, L, .012, .18, L / 2, H + .34, .1 + i * .2, stMat('#cfcfcf', {metalness: .4, roughness: .4})); b.rotation.x = .35; } }
   spans.push([ox, L, W]); ig.position.x = ox; ox += L + 1.5; }
  else { const L = M(it.L), H = M(it.H), n = Math.max(1, Math.ceil((it.L - it.gates * 1000) / it.ps)), seg = (L - it.gates) / n;
   for (let i = 0; i <= n; i++) stBox(ig, .08, H + .1, .08, i * seg, (H + .1) / 2, 0, dark);
   for (let i = 0; i < n; i++) { const x0 = i * seg + .04, w = seg - .08;
    if (it.kind === 'boards') { const rb = Math.ceil(it.H / 110); for (let r = 0; r < rb; r++) stBox(ig, w, .09, .02, x0 + w / 2, .06 + r * .11 + .045, .05, mat); }
    else if (it.kind === 'sheet') stBox(ig, w, H - .1, .02, x0 + w / 2, H / 2, .05, mat);
    else { stBox(ig, w, .05, .05, x0 + w / 2, .2, .05, mat); stBox(ig, w, .05, .05, x0 + w / 2, H - .1, .05, mat); for (let b = 0; b < Math.floor(w / .12); b++) stBox(ig, .02, H - .3, .02, x0 + .06 + b * .12, H / 2 + .05, .05, mat); } }
   for (let gt = 0; gt < it.gates; gt++) { const x0 = L - it.gates + gt; stBox(ig, .08, H + .1, .08, x0 + 1, (H + .1) / 2, 0, dark); stBox(ig, .9, H - .2, .04, x0 + .5, H / 2, .05, stMat(new THREE.Color(it.col).offsetHSL(0, 0, .08))); }
   ig.position.set(ox, 0, -1); spans.push([ox, L, .3]); ox += L + 1.5; }
  if (it.id === ESel) { const bb = new THREE.Box3().setFromObject(ig); g.add(new THREE.Box3Helper(bb, 0xc9a55a)); } }
 E3.req(); return {cx: ox / 2, span: Math.max(6, ox)};
}
/* interfață */
function eOpen(ov) { eLoad(); eRender(ov); }
function eClose() { if (E3) { E3.dispose(); E3 = null; } }
function eRender(ov) {
 eClose(); const it = ES.items.find(i => i.id === ESel) || ES.items[0], rows = eAll(), t = stRowsTotal(rows) * (1 + ES.markup / 100);
 ov.innerHTML = stTop(WL('🌿 Amenajări exterioare', '🌿 Outdoor'), ES.name, `<button class="ckb" id="eCSV">CSV (Excel)</button><button class="btn gold" id="ePDF">${WL('Ofertă PDF', 'Quote PDF')}</button>`, money(vatInfo(t).gross))
 + `<div class="stbody"><div class="stside"><div class="sth">${WL('Elemente', 'Elements')}</div><div class="stlist">${ES.items.map(i => `<button class="stitem${i === it ? ' on' : ''}" data-i="${i.id}"><span>${OT[i.t].ic} ${esc(i.name)}<small>${fmtN(i.L / 1000, 2)} m${i.W ? ' × ' + fmtN(i.W / 1000, 2) + ' m' : ''}</small></span><b>${money(stRowsTotal(eCalc(i)))}</b></button>`).join('')}</div>
  <div class="stcat">${Object.entries(OT).map(([k, d]) => `<button data-add="${k}"><span>${d.ic}</span>+ ${esc(d.n)}</button>`).join('')}</div>
  <div class="stgrid">${stNum('markup', WL('Adaos (%)', 'Markup (%)'), ES.markup)}</div></div>
 <div class="stmain"><div class="stview" id="eView"><div class="sthint">${WL('3D orientativ · rotește cu degetul', 'Indicative 3D · drag to orbit')}</div></div><div class="stbot"><div class="sth">${WL('Materiale', 'Materials')} — ${esc(it ? it.name : '')}</div><div class="sttabw">${stTable(it ? eCalc(it) : [], true)}</div></div></div><div class="stright">${it ? eEditor(it) : ''}</div></div>`;
 stBindTop(ov, v => { ES.name = v; eSave(); });
 ov.querySelectorAll('[data-i]').forEach(b => b.onclick = () => { ESel = b.dataset.i; eRender(ov); });
 ov.querySelectorAll('[data-add]').forEach(b => b.onclick = () => { const n = eNew(b.dataset.add); ES.items.push(n); ESel = n.id; eSave(); eRender(ov); });
 stBindFields(ov.querySelector('.stside .stgrid'), ES, () => { ES.markup = stClamp(ES.markup, 0, 300); eSave(); eRender(ov); }, ['markup']);
 stBindPrices(ov, ES.p, () => { eSave(); eRender(ov); });
 $('#eCSV').onclick = () => stCSV(`Atelia_${WL('exterior', 'outdoor')}.csv`, rows); $('#ePDF').onclick = () => ePDF().catch(e => toast(e.message));
 if (it) { const ed = ov.querySelector('#eEd'); stBindFields(ed, it, k => { if (k === 'L') it.L = stClamp(it.L, 1000, 100000); if (k === 'W') it.W = stClamp(it.W, 800, 20000); if (k === 'H') it.H = stClamp(it.H, 600, 5000); if (k === 'js') it.js = stClamp(it.js, 250, 600); if (k === 'ps') it.ps = stClamp(it.ps, 1000, 4000); if (k === 'gates') it.gates = stClamp(Math.round(it.gates), 0, 3); eSave(); eRender(ov); }, ['L', 'W', 'H', 'h', 'bw', 'gap', 'js', 'ps', 'gates']);
  ed.querySelector('[data-col]').onchange = e => { it.col = e.target.value; eSave(); eRender(ov); };
  $('#eDel').onclick = () => { ES.items = ES.items.filter(i => i !== it); ESel = ES.items[0] && ES.items[0].id; eSave(); eRender(ov); }; }
 E3 = stViewer($('#eView')); const f = e3Build(); E3.frame(f.cx, .5, 1.5, f.span * .75 + 4);
}
function eEditor(it) {
 const f = [stTxt('name', WL('Nume', 'Name'), it.name), stNum('L', WL('Lungime (mm)', 'Length (mm)'), it.L)];
 if (it.t === 'deck') f.push(stNum('W', WL('Lățime (mm)', 'Width (mm)'), it.W), stSel('mat', WL('Material', 'Material'), it.mat, {wpc: 'WPC', wood: WL('Lemn', 'Timber')}), stNum('h', WL('Înălțime de la sol (mm)', 'Height above ground (mm)'), it.h), stNum('bw', WL('Lățime placă (mm)', 'Board width (mm)'), it.bw), stNum('gap', WL('Rost (mm)', 'Gap (mm)'), it.gap), stNum('js', WL('Distanță grinzi (mm)', 'Joist spacing (mm)'), it.js));
 if (it.t === 'perg') f.push(stNum('W', WL('Lățime (mm)', 'Width (mm)'), it.W), stNum('H', WL('Înălțime liberă (mm)', 'Clear height (mm)'), it.H), stNum('ps', WL('Distanță stâlpi max. (mm)', 'Max post spacing (mm)'), it.ps), stSel('roof', WL('Acoperiș', 'Roof'), it.roof, {none: WL('Doar structură', 'Frame only'), poly: WL('Policarbonat', 'Polycarbonate'), louv: WL('Lamele reglabile', 'Adjustable louvres')}));
 if (it.t === 'fence') f.push(stNum('H', WL('Înălțime (mm)', 'Height (mm)'), it.H), stNum('ps', WL('Distanță stâlpi (mm)', 'Post spacing (mm)'), it.ps), stSel('kind', WL('Tip', 'Type'), it.kind, {boards: WL('Șipci orizontale', 'Horizontal boards'), panel: WL('Panouri', 'Panels'), sheet: WL('Tablă', 'Steel sheet')}), stNum('gates', WL('Porți pietonale', 'Gates'), it.gates));
 const warn = []; if (it.t === 'deck' && it.js > 500) warn.push(WL('Distanța dintre grinzi peste 50 cm: plăcile se pot îndoi — verifică fișa producătorului', 'Joists over 50 cm apart: boards may flex — check the manufacturer sheet'));
 if (it.t === 'perg' && it.ps > 3500) warn.push(WL('Deschidere mare între stâlpi: grinda trebuie verificată de un inginer', 'Large span between posts: have the beam checked by an engineer'));
 if (it.t === 'fence' && it.H > 2000) warn.push(WL('Gard peste 2 m: verifică regulamentul de urbanism local', 'Fence over 2 m: check local planning rules'));
 return `<div class="sth">${OT[it.t].ic} ${esc(OT[it.t].n)}</div><div class="stgrid" id="eEd">${f.join('')}<label class="pf"><span>${WL('Culoare', 'Colour')}</span><input type="color" class="inp" data-col value="${it.col}" style="height:40px;padding:2px"></label></div>${warn.map(w => `<div class="stwarn">${esc(w)}</div>`).join('')}<div class="ckbtns"><button class="ckb" id="eDel">${WL('Șterge elementul', 'Delete element')}</button></div>`;
}
async function ePDF() {
 const host = document.createElement('div'); host.style.cssText = 'position:fixed;left:-3000px;top:0;width:1400px;height:900px'; document.body.appendChild(host);
 const keep = E3; E3 = stViewer(host); const f = e3Build(); E3.frame(f.cx, .5, 1.5, f.span * .7 + 4); const shot = E3.snap(1400, 900); E3.dispose(); host.remove(); E3 = keep;
 const rows = eAll(), mk = stRowsTotal(rows) * ES.markup / 100; await stPDF(ES.name, WL('Ofertă — ', 'Quote — ') + ES.name, ES.items.map(i => i.name).join(' · '), [{c: shot, t: WL('Vizualizare 3D orientativă', 'Indicative 3D view')}], rows.concat(mk > 0 ? [{g: WL('Organizare, transport, profit', 'Overheads, transport, profit'), n: WL(`Adaos ${ES.markup}%`, `Markup ${ES.markup}%`), q: 1, u: '-', pu: mk}] : []),
  [WL('Fundațiile, ancorajele și structura (pergole, garduri înalte) se verifică de un specialist în funcție de teren, vânt și zăpadă.', 'Foundations, anchors and structure (pergolas, tall fences) must be checked by a specialist for soil, wind and snow loads.')]);
}
stRegister('ext', {after: 'ren', ic: '🌿', n: WL('Amenajări exterioare', 'Outdoor'), d: WL('Terase, pergole, garduri · 3D și materiale', 'Decks, pergolas, fences · 3D and materials'), open: eOpen, close: eClose,
 convert: f => { const s = stLoad('atelia.ext', eDef); for (const k in s.p) s.p[k] = r2(s.p[k] * f); stSave('atelia.ext', s); if (ES) ES = s; }});
