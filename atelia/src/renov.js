/* ================== DOMENIUL 5: RENOVĂRI & CONSTRUCȚII (Atelia) ==================
   Pe fiecare cameră bifezi lucrările; aplicația calculează materialele în ambalaje reale
   (litri, saci, cutii, plăci, profile), manopera și devizul cu adaos, pe cameră și total. */
const RW = {
 demol: {n: WL('Desfacere finisaje vechi', 'Strip old finishes'), ic: '⛏️'},
 glet: {n: WL('Glet + șlefuire pereți', 'Skim coat walls'), ic: '🧴'},
 paint: {n: WL('Zugrăveli pereți', 'Paint walls'), ic: '🎨'},
 ceil: {n: WL('Zugrăveli tavan', 'Paint ceiling'), ic: '⬜'},
 lam: {n: WL('Parchet laminat', 'Laminate floor'), ic: '🪵'},
 tilef: {n: WL('Gresie pardoseală', 'Floor tiles'), ic: '🔲'},
 tilew: {n: WL('Faianță pereți', 'Wall tiles'), ic: '🧱'},
 gkw: {n: WL('Perete gips-carton', 'Drywall partition'), ic: '📏'},
 gkc: {n: WL('Tavan fals gips-carton', 'Drywall ceiling'), ic: '🔳'},
 elec: {n: WL('Prize / întrerupătoare noi', 'New sockets / switches'), ic: '🔌'}};
const RP_DEF = {paint: 32, primer: 22, glet: 55, lam: 65, folie: 4, plinta: 18, gres: 75, faian: 70, adez: 38, chit: 28, prof: 18, gk: 38, cw: 22, uw: 16, cd: 18, ud: 14, susp: 2.5, surub: 0.12, vata: 18, banda: 25, doza: 9, priza: 28, cablu: 4.2, saci: 3,
 lDemol: 25, lGlet: 22, lPaint: 16, lLam: 30, lGres: 75, lFaian: 85, lGkw: 70, lGkc: 85, lElec: 65};
const RP_N = {paint: [WL('Vopsea lavabilă', 'Emulsion paint'), 'l'], primer: [WL('Amorsă', 'Primer'), 'l'], glet: [WL('Glet de finisaj, sac 20 kg', 'Finishing skim coat, 20 kg bag'), WL('sac', 'bag')], lam: [WL('Parchet laminat', 'Laminate flooring'), 'm²'], folie: [WL('Folie / izolație sub parchet', 'Underlay'), 'm²'],
 plinta: [WL('Plintă', 'Skirting'), 'm'], gres: [WL('Gresie', 'Floor tiles'), 'm²'], faian: [WL('Faianță', 'Wall tiles'), 'm²'], adez: [WL('Adeziv placări, sac 25 kg', 'Tile adhesive, 25 kg bag'), WL('sac', 'bag')], chit: [WL('Chit de rosturi, 5 kg', 'Grout, 5 kg'), WL('buc', 'pcs')],
 prof: [WL('Profil colț / terminație', 'Edge trim'), 'm'], gk: [WL('Placă gips-carton 1200×2600', 'Plasterboard 1200×2600'), WL('buc', 'pcs')], cw: [WL('Profil CW 50, 3 m', 'CW 50 stud, 3 m'), WL('buc', 'pcs')], uw: [WL('Profil UW 50, 3 m', 'UW 50 track, 3 m'), WL('buc', 'pcs')],
 cd: [WL('Profil CD 60, 3 m', 'CD 60 profile, 3 m'), WL('buc', 'pcs')], ud: [WL('Profil UD 28, 3 m', 'UD 28 track, 3 m'), WL('buc', 'pcs')], susp: [WL('Accesorii prindere (tije, brățări)', 'Hangers & clips'), WL('buc', 'pcs')], surub: [WL('Șuruburi gips-carton', 'Drywall screws'), WL('buc', 'pcs')],
 vata: [WL('Vată minerală 5 cm', 'Mineral wool 5 cm'), 'm²'], banda: [WL('Bandă + chit rosturi gips-carton', 'Joint tape + compound'), WL('set', 'set')], doza: [WL('Doză aparat', 'Back box'), WL('buc', 'pcs')], priza: [WL('Priză / întrerupător', 'Socket / switch'), WL('buc', 'pcs')], cablu: [WL('Cablu CYY-F 3×2,5', 'Cable 3×2.5'), 'm'], saci: [WL('Saci moloz', 'Rubble bags'), WL('buc', 'pcs')],
 lDemol: [WL('Manoperă desfacere', 'Labour: stripping'), 'm²'], lGlet: [WL('Manoperă glet', 'Labour: skim coat'), 'm²'], lPaint: [WL('Manoperă zugrăvit', 'Labour: painting'), 'm²'], lLam: [WL('Manoperă parchet', 'Labour: laminate'), 'm²'], lGres: [WL('Manoperă gresie', 'Labour: floor tiling'), 'm²'],
 lFaian: [WL('Manoperă faianță', 'Labour: wall tiling'), 'm²'], lGkw: [WL('Manoperă perete gips-carton', 'Labour: drywall partition'), 'm²'], lGkc: [WL('Manoperă tavan gips-carton', 'Labour: drywall ceiling'), 'm²'], lElec: [WL('Manoperă punct electric', 'Labour: electrical point'), WL('buc', 'pcs')]};
let RS = null;
const rDef = () => ({name: WL('Renovare — proiect nou', 'Renovation — new project'), rooms: [], cur: 0, p: Object.fromEntries(Object.entries(RP_DEF).map(([k, v]) => [k, r2(v * DEF_F())])), waste: 10, coats: 2, markup: 15, tab: 'room'});
function rNewRoom(p = {}) { const wet = !!p.wet; return Object.assign({id: nid(), name: WL('Cameră', 'Room'), L: 4000, W: 3500, H: 2650, op: 4, wet, tileH: wet ? 2100 : 0, gkLen: 0, elecN: 4,
 w: {demol: false, glet: !wet, paint: !wet, ceil: true, lam: !wet, tilef: wet, tilew: wet, gkw: false, gkc: false, elec: false}}, p); }
function rLoad() { RS = stLoad('atelia.ren', rDef); RS.p = Object.assign(Object.fromEntries(Object.entries(RP_DEF).map(([k, v]) => [k, r2(v * DEF_F())])), RS.p || {}); if (!RS.rooms.length) { RS.rooms.push(rNewRoom({name: WL('Living', 'Living room')}), rNewRoom({name: WL('Baie', 'Bathroom'), L: 2400, W: 1800, op: 1.6, wet: true})); } }
function rSave() { stSave('atelia.ren', RS); }
const rCur = () => RS.rooms[RS.cur] || RS.rooms[0];
function rGeo(R) { const A = R.L * R.W / 1e6, P = 2 * (R.L + R.W) / 1000, H = R.H / 1000, gross = P * H, net = Math.max(0, gross - R.op); return {A, P, H, gross, net}; }
/* calcul materiale + manoperă pentru o cameră */
function rCalc(R) {
 const G = rGeo(R), p = RS.p, w = R.w, wf = 1 + RS.waste / 100, rows = [], g = R.name;
 const add = (k, q, note) => { if (q > 0) rows.push({g, n: RP_N[k][0], q: Math.round(q * 100) / 100, u: RP_N[k][1], pu: p[k], pk: k, note}); };
 const tileWall = w.tilew ? Math.max(0, G.P * Math.min(R.tileH, R.H) / 1000 - Math.min(R.op, G.P * Math.min(R.tileH, R.H) / 1000 * .3)) : 0;
 const paintWall = w.paint ? Math.max(0, G.net - tileWall) : 0;
 if (w.demol) { add('lDemol', G.A + (w.tilew ? tileWall : 0), WL('podea + placări vechi', 'floor + old cladding')); add('saci', Math.ceil((G.A + tileWall) * 1.5)); }
 if (w.glet) { const ar = Math.max(0, G.net - tileWall) + (w.ceil ? G.A : 0); add('glet', Math.ceil(ar * 1.5 / 20), WL(`${fmtN(ar, 1)} m², ~1,5 kg/m² în 2 straturi`, `${fmtN(ar, 1)} m², ~1.5 kg/m² in 2 coats`)); add('lGlet', ar); }
 const pArea = paintWall + (w.ceil ? G.A : 0);
 if (pArea > 0) { add('primer', Math.ceil(pArea / 8 * 10) / 10, WL('~8 m²/l', '~8 m²/l')); add('paint', Math.ceil(pArea * RS.coats / 10 * 1.05 * 10) / 10, WL(`${fmtN(pArea, 1)} m² × ${RS.coats} straturi, ~10 m²/l`, `${fmtN(pArea, 1)} m² × ${RS.coats} coats, ~10 m²/l`)); add('lPaint', pArea); }
 if (w.lam) { add('lam', Math.ceil(G.A * Math.max(wf, 1.07) * 10) / 10, WL(`${fmtN(G.A, 1)} m² + pierderi`, `${fmtN(G.A, 1)} m² + waste`)); add('folie', Math.ceil(G.A * 1.1)); add('plinta', Math.ceil((G.P - .9) * 1.05 * 10) / 10); add('lLam', G.A); }
 if (w.tilef) { const a = G.A * wf; add('gres', Math.ceil(a * 10) / 10, WL(`${fmtN(G.A, 1)} m² + ${RS.waste}%`, `${fmtN(G.A, 1)} m² + ${RS.waste}%`)); add('lGres', G.A); if (!w.lam) add('plinta', Math.ceil((G.P - .9) * 10) / 10); }
 if (w.tilew) { add('faian', Math.ceil(tileWall * wf * 10) / 10, WL(`${fmtN(tileWall, 1)} m² până la ${fmtN(R.tileH / 1000, 2)} m`, `${fmtN(tileWall, 1)} m² up to ${fmtN(R.tileH / 1000, 2)} m`)); add('prof', Math.ceil(G.P + 4 * Math.min(R.tileH, R.H) / 1000)); add('lFaian', tileWall); }
 const tiled = (w.tilef ? G.A : 0) + tileWall; if (tiled > 0) { add('adez', Math.ceil(tiled * 5 / 25), WL('~5 kg/m²', '~5 kg/m²')); add('chit', Math.ceil(tiled * .5 / 5), WL('~0,5 kg/m²', '~0.5 kg/m²')); }
 if (w.gkw && R.gkLen > 0) { const L = R.gkLen / 1000, a = L * G.H; add('gk', Math.ceil(2 * a / 3.12 * 1.1), WL(`2 fețe × ${fmtN(a, 1)} m²`, `2 faces × ${fmtN(a, 1)} m²`)); add('cw', Math.ceil(L / .6 + 1) * Math.ceil(G.H / 3)); add('uw', Math.ceil(2 * L / 3)); add('vata', Math.ceil(a)); add('surub', Math.ceil(2 * a * 25)); add('banda', Math.ceil(a / 15)); add('lGkw', a); }
 if (w.gkc) { add('gk', Math.ceil(G.A / 3.12 * 1.1)); add('cd', Math.ceil(G.A * 3.2 / 3)); add('ud', Math.ceil(G.P / 3)); add('susp', Math.ceil(G.A * 2.2)); add('surub', Math.ceil(G.A * 25)); add('banda', Math.ceil(G.A / 15)); add('lGkc', G.A); }
 if (w.elec && R.elecN > 0) { add('doza', R.elecN); add('priza', R.elecN); add('cablu', Math.ceil(R.elecN * 6)); add('lElec', R.elecN); }
 return rows;
}
function rAllRows() { return RS.rooms.flatMap(rCalc); }
function rSplit(rows) { const lab = rows.filter(r => r.pk && r.pk[0] === 'l' && r.pk.length > 2 && r.pk[1] === r.pk[1].toUpperCase()); const mat = rows.filter(r => !lab.includes(r)); return {mat: stRowsTotal(mat), lab: stRowsTotal(lab)}; }
/* totaluri pe materiale, comasate (pentru cumpărare) */
function rMerged(rows) { const m = {}; rows.forEach(r => { const k = r.pk; if (!m[k]) m[k] = Object.assign({}, r, {g: k[0] === 'l' && k[1] === k[1].toUpperCase() ? WL('Manoperă', 'Labour') : WL('Materiale', 'Materials'), q: 0, note: ''}); m[k].q = Math.round((m[k].q + r.q) * 100) / 100; });
 return Object.values(m).sort((a, b) => (a.g > b.g ? 1 : -1)); }
/* interfață */
function rOpen(ov) { rLoad(); rRender(ov); }
function rRender(ov) {
 const R = rCur(), rows = RS.tab === 'all' ? rMerged(rAllRows()) : rCalc(R), all = rAllRows(), sp = rSplit(all), tot = (sp.mat + sp.lab) * (1 + RS.markup / 100);
 ov.innerHTML = stTop(WL('🧱 Renovări & construcții', '🧱 Renovation & construction'), RS.name, `<button class="ckb" id="rCSV">CSV (Excel)</button><button class="btn gold" id="rPDF">${WL('Deviz PDF', 'Estimate PDF')}</button>`, money(vatInfo(tot).gross))
 + `<div class="stbody two"><div class="stside"><div class="sth">${WL('Camere', 'Rooms')}</div><div class="stlist">${RS.rooms.map((r, i) => { const s = rSplit(rCalc(r)); return `<button class="stitem${i === RS.cur && RS.tab !== 'all' ? ' on' : ''}" data-room="${i}"><span>${esc(r.name)}<small>${fmtN(r.L / 1000, 2)} × ${fmtN(r.W / 1000, 2)} m · ${Object.keys(RW).filter(k => r.w[k]).length} ${WL('lucrări', 'jobs')}</small></span><b>${money(s.mat + s.lab)}</b></button>`; }).join('')}
  <button class="stitem${RS.tab === 'all' ? ' on' : ''}" id="rAll"><span>📋 ${WL('Toată lucrarea (de cumpărat)', 'Whole job (to buy)')}<small>${WL('materialele comasate', 'materials merged')}</small></span></button></div>
  <div class="ckbtns" style="flex-wrap:wrap"><button class="ckb" id="rAdd">+ ${WL('Cameră', 'Room')}</button><button class="ckb" id="rAddW">+ ${WL('Baie / bucătărie', 'Bath / kitchen')}</button>${typeof AS !== 'undefined' ? `<button class="ckb" id="rImp">📐 ${WL('Din planul de arhitectură', 'From the floor plan')}</button>` : ''}</div>
  <div class="stkpi"><div><b>${money(sp.mat)}</b><small>${WL('materiale', 'materials')}</small></div><div><b>${money(sp.lab)}</b><small>${WL('manoperă', 'labour')}</small></div><div><b>${RS.markup}%</b><small>${WL('adaos / profit', 'markup')}</small></div><div><b>${money(tot)}</b><small>${WL('total fără TVA', 'total excl. VAT')}</small></div></div>
  <div class="stgrid" id="rGen">${stNum('waste', WL('Pierderi placări (%)', 'Tile waste (%)'), RS.waste)}${stNum('coats', WL('Straturi vopsea', 'Paint coats'), RS.coats)}${stNum('markup', WL('Adaos (%)', 'Markup (%)'), RS.markup)}</div></div>
 <div class="stmain" style="overflow:auto;padding:12px;gap:12px">${RS.tab === 'all' ? '' : rEditor(R)}<div class="sth">${RS.tab === 'all' ? WL('Listă de cumpărături pentru toată lucrarea · prețurile se modifică direct în tabel', 'Shopping list for the whole job · edit prices directly in the table') : WL('Materiale și manoperă pentru camera aceasta · prețurile se modifică direct în tabel', 'Materials and labour for this room · edit prices in the table')}</div>
 <div class="sttabw">${stTable(rows, true)}</div><div class="stnote">${WL('Consumurile sunt valori uzuale de catalog (vopsea ~10 m²/l/strat, adeziv ~5 kg/m², glet ~1,5 kg/m²). Verifică fișa tehnică a produsului ales și măsoară la fața locului.', 'Consumption uses typical catalogue values (paint ~10 m²/l/coat, adhesive ~5 kg/m², skim ~1.5 kg/m²). Check the chosen product data sheet and measure on site.')}</div></div></div>`;
 stBindTop(ov, v => { RS.name = v; rSave(); });
 ov.querySelectorAll('[data-room]').forEach(b => b.onclick = () => { RS.cur = +b.dataset.room; RS.tab = 'room'; rSave(); rRender(ov); });
 $('#rAll').onclick = () => { RS.tab = 'all'; rSave(); rRender(ov); };
 $('#rAdd').onclick = () => { RS.rooms.push(rNewRoom({name: WL('Cameră', 'Room') + ' ' + (RS.rooms.length + 1)})); RS.cur = RS.rooms.length - 1; RS.tab = 'room'; rSave(); rRender(ov); };
 $('#rAddW').onclick = () => { RS.rooms.push(rNewRoom({name: WL('Baie', 'Bathroom'), L: 2400, W: 1800, op: 1.6, wet: true})); RS.cur = RS.rooms.length - 1; RS.tab = 'room'; rSave(); rRender(ov); };
 const imp = $('#rImp'); if (imp) imp.onclick = () => { const a = stLoad('atelia.arh', aDef); if (!a.rooms.length) return toast(WL('Planul de arhitectură e gol', 'The floor plan is empty')); const keep = AS; AS = a; aSendRenov(a.rooms); AS = keep; };
 stBindFields($('#rGen'), RS, () => { RS.waste = stClamp(RS.waste, 0, 40); RS.coats = stClamp(Math.round(RS.coats), 1, 4); RS.markup = stClamp(RS.markup, 0, 300); rSave(); rRender(ov); }, ['waste', 'coats', 'markup']);
 stBindPrices(ov, RS.p, () => { rSave(); rRender(ov); });
 $('#rCSV').onclick = () => stCSV(`Atelia_${WL('deviz', 'estimate')}.csv`, rAllRows().concat([{g: WL('Total', 'Total'), n: WL(`Adaos ${RS.markup}%`, `Markup ${RS.markup}%`), q: 1, u: '', pu: (sp.mat + sp.lab) * RS.markup / 100}]));
 $('#rPDF').onclick = () => rPDF().catch(e => toast(e.message));
 if (RS.tab !== 'all') rBindEditor(R, ov);
}
function rEditor(R) { const G = rGeo(R);
 return `<div class="stcard"><div class="stgrid" style="grid-template-columns:repeat(auto-fill,minmax(150px,1fr))">${stTxt('name', WL('Cameră', 'Room'), R.name)}${stNum('L', WL('Lungime (mm)', 'Length (mm)'), R.L)}${stNum('W', WL('Lățime (mm)', 'Width (mm)'), R.W)}${stNum('H', WL('Înălțime (mm)', 'Height (mm)'), R.H)}${stNum('op', WL('Goluri uși+ferestre (m²)', 'Door+window openings (m²)'), R.op)}</div>
 <div class="stkpi" style="grid-template-columns:repeat(4,1fr);margin-top:8px"><div><b>${fmtN(G.A, 2)} m²</b><small>${WL('pardoseală / tavan', 'floor / ceiling')}</small></div><div><b>${fmtN(G.net, 2)} m²</b><small>${WL('pereți netă', 'net walls')}</small></div><div><b>${fmtN(G.P, 2)} m</b><small>${WL('perimetru', 'perimeter')}</small></div><div><b>${fmtN(G.A * G.H, 1)} m³</b><small>${WL('volum', 'volume')}</small></div></div></div>
 <div class="sth">${WL('Ce se face în camera asta', 'Work in this room')}</div><div class="stcat" style="grid-template-columns:repeat(auto-fill,minmax(150px,1fr))">${Object.entries(RW).map(([k, d]) => `<button data-w="${k}" style="${R.w[k] ? 'border-color:var(--gold);background:#1c1810' : ''}"><span>${d.ic}</span>${esc(d.n)}<small>${R.w[k] ? '✓ ' + WL('inclus', 'included') : WL('atinge ca să incluzi', 'tap to include')}</small></button>`).join('')}</div>
 ${R.w.tilew || R.w.gkw || R.w.elec ? `<div class="stgrid" style="grid-template-columns:repeat(auto-fill,minmax(150px,1fr))">${R.w.tilew ? stNum('tileH', WL('Faianță până la (mm)', 'Tiles up to (mm)'), R.tileH) : ''}${R.w.gkw ? stNum('gkLen', WL('Lungime perete gips (mm)', 'Partition length (mm)'), R.gkLen) : ''}${R.w.elec ? stNum('elecN', WL('Puncte electrice (buc)', 'Electrical points'), R.elecN) : ''}</div>` : ''}
 <div class="ckbtns"><button class="ckb" id="rDup">${WL('Duplică camera', 'Duplicate room')}</button>${RS.rooms.length > 1 ? `<button class="ckb" id="rDel">${WL('Șterge camera', 'Delete room')}</button>` : ''}</div>`; }
function rBindEditor(R, ov) {
 const box = ov.querySelector('.stmain');
 box.querySelectorAll('.stcard [data-f], .stgrid [data-f]').forEach(e => e.onchange = () => { const k = e.dataset.f; let v = e.value;
  if (k === 'name') v = cleanTxt(v); else { v = Math.max(0, +String(v).replace(',', '.') || 0); if (['L', 'W'].includes(k)) v = stClamp(v, 500, 30000); if (k === 'H') v = stClamp(v, 1800, 8000); }
  R[k] = v; rSave(); rRender(ov); });
 box.querySelectorAll('[data-w]').forEach(b => b.onclick = () => { const k = b.dataset.w; R.w[k] = !R.w[k]; if (k === 'gkw' && R.w.gkw && !R.gkLen) R.gkLen = 3000; if (k === 'tilew' && R.w.tilew && !R.tileH) R.tileH = 2100; rSave(); rRender(ov); });
 $('#rDup').onclick = () => { const c = JSON.parse(JSON.stringify(R)); c.id = nid(); c.name += ' (2)'; RS.rooms.push(c); RS.cur = RS.rooms.length - 1; rSave(); rRender(ov); };
 const d = $('#rDel'); if (d) d.onclick = () => { RS.rooms.splice(RS.cur, 1); RS.cur = 0; rSave(); rRender(ov); };
}
async function rPDF() {
 const all = rAllRows(), sp = rSplit(all), mk = (sp.mat + sp.lab) * RS.markup / 100;
 const rows = all.concat(mk > 0 ? [{g: WL('Organizare, transport, profit', 'Overheads, transport, profit'), n: WL(`Adaos ${RS.markup}%`, `Markup ${RS.markup}%`), q: 1, u: '-', pu: mk}] : []);
 await stPDF(RS.name, WL('Deviz estimativ — ', 'Estimate — ') + RS.name, `${RS.rooms.length} ${WL('camere', 'rooms')} · ${WL('materiale', 'materials')} ${money(sp.mat)} · ${WL('manoperă', 'labour')} ${money(sp.lab)}`, [], rows,
  [WL('Ofertă valabilă 30 de zile. Prețurile materialelor pot varia la furnizor; cantitățile finale se stabilesc după măsurători.', 'Quote valid for 30 days. Material prices may change at the supplier; final quantities are set after measurement.')]);
}
stRegister('ren', {after: 'arh', ic: '🧱', n: WL('Renovări & construcții', 'Renovation & construction'), d: WL('Materiale calculate, manoperă, deviz PDF', 'Material take-off, labour, PDF estimate'), open: rOpen,
 convert: f => { const s = stLoad('atelia.ren', rDef); for (const k in s.p) s.p[k] = r2(s.p[k] * f); stSave('atelia.ren', s); if (RS) RS = s; }});
