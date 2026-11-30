/* ================== DOMENIUL 8: MOBILIER COMERCIAL (Atelia) ==================
   Șabloane pentru magazine, cafenele, recepții și vestiare, construite cu același motor
   ca mobila la comandă — deci primesc automat debitare, CNC, etichete și ofertă. */
const CTPL = {
 counter: {n: WL('Tejghea magazin', 'Shop counter'), ic: '🛒', d: WL('Corpuri cu sertare și uși + blat continuu', 'Drawer and door units + continuous top'), L: 2400, units: ['base_drawer3', 'base_door2'], top: 1},
 wallshop: {n: WL('Rafturi perete magazin', 'Shop wall shelving'), ic: '🏬', d: WL('Module deschise pe toată lungimea peretelui', 'Open modules along the whole wall'), L: 4800, units: ['hall_open']},
 reception: {n: WL('Recepție', 'Reception desk'), ic: '🛎️', d: WL('Blat de lucru, sertare, coloane deschise la capete', 'Worktop, drawers, open columns at the ends'), L: 3000, units: ['base_drawer2', 'base_door2', 'base_drawer2'], top: 1, ends: 'tall_open'},
 bar: {n: WL('Bar / cafenea', 'Bar / café'), ic: '☕', d: WL('Blat bar, corpuri jos, vitrine sus pentru pahare', 'Bar top, base units, glass wall units'), L: 3600, units: ['base_door2', 'base_drawer3', 'base_sink', 'base_door2'], top: 1, upper: 'wall_glass'},
 showcase: {n: WL('Vitrine showroom', 'Showroom display cases'), ic: '💎', d: WL('Vitrine înalte cu sticlă', 'Tall glass display cabinets'), L: 3200, units: ['tall_glass']},
 lockers: {n: WL('Vestiar angajați', 'Staff lockers'), ic: '🔐', d: WL('Dulapuri individuale, 1 ușă fiecare', 'Individual single-door lockers'), L: 3000, units: ['ward1'], unitW: 500},
 office: {n: WL('Birou open-space (dulapuri)', 'Office storage wall'), ic: '🗂️', d: WL('Dulapuri înalte + corpuri joase cu blat', 'Tall cabinets + low units with top'), L: 4000, units: ['tall_door', 'base_door2', 'base_door2', 'tall_door']}};
const CCOL = {alb: [WL('Alb', 'White'), 'alb', 'stejar'], gri: [WL('Gri + beton', 'Grey + concrete'), 'gri', 'beton'], negru: [WL('Negru + stejar', 'Black + oak'), 'negru', 'stejar'], nuc: [WL('Nuc + marmură', 'Walnut + marble'), 'nuc', 'marmura'], stejar: [WL('Stejar + antracit', 'Oak + anthracite'), 'stejar', 'antracit']};
let CS = null;
function cLoad() { CS = stLoad('atelia.com', () => ({tpl: 'counter', L: 2400, col: 'alb', H: 2800})); }
function cBuild(k, L, colKey, roomH) {
 const t = CTPL[k], items = [], col = CCOL[colKey] || CCOL.alb, cf = w => (typeof colorFrom === 'function' && colorFrom(w)) || null;
 const endW = t.ends ? TYPES[t.ends].w : 0, run = Math.max(600, L - 2 * endW);
 const baseW = t.unitW || Math.round(t.units.reduce((a, u) => a + TYPES[u].w, 0) / t.units.length);
 const n = Math.max(1, Math.round(run / baseW)), w = Math.round(run / n);
 if (t.ends) { items.push(makeCab(t.ends, {wall: 'back', s: endW / 2})); items.push(makeCab(t.ends, {wall: 'back', s: L - endW / 2})); }
 for (let i = 0; i < n; i++) items.push(makeCab(t.units[i % t.units.length], {wall: 'back', s: endW + w * (i + .5), w}));
 if (t.top) items.push(makeCab('counter', {wall: 'back', s: endW + run / 2, w: run}));
 if (t.upper) for (let i = 0; i < n; i++) items.push(makeCab(t.upper, {wall: 'back', s: endW + w * (i + .5), w}));
 const mat = {body: cf(col[1]) || 'W1000', front: cf(col[1]) || 'W1000', counter: cf(col[2]) || 'H1145'};
 return {v: 3, pid: nid(), name: t.n, room: {w: Math.max(L + 600, 2000), d: 3000, h: roomH, left: false, right: false}, mat, custom: {}, rates: {...DEFAULT_RATES}, std: {...STD_DEF}, items};
}
function cOpen(ov) { cLoad(); cRender(ov); }
function cRender(ov) {
 const t = CTPL[CS.tpl];
 ov.innerHTML = stTop(WL('🏬 Mobilier comercial', '🏬 Commercial furniture'), WL('Alege ce construiești', 'Choose what to build'), '', null)
 + `<div class="stbody two"><div class="stside"><div class="sth">${WL('Șabloane', 'Templates')}</div><div class="stlist">${Object.entries(CTPL).map(([k, d]) => `<button class="stitem${k === CS.tpl ? ' on' : ''}" data-t="${k}"><span>${d.ic} ${esc(d.n)}<small>${esc(d.d)}</small></span></button>`).join('')}</div></div>
 <div class="stmain" style="padding:16px;overflow:auto;gap:14px"><div class="stcard" style="padding:16px"><div style="font-size:30px">${t.ic}</div><h2 style="margin:6px 0 4px;font:700 20px Inter,Arial">${esc(t.n)}</h2><div class="stnote">${esc(t.d)}</div>
  <div class="stgrid" id="cEd" style="margin-top:12px">${stNum('L', WL('Lungime totală (mm)', 'Total length (mm)'), CS.L)}${stNum('H', WL('Înălțime încăpere (mm)', 'Room height (mm)'), CS.H)}${stSel('col', WL('Combinație de culori', 'Colour scheme'), CS.col, Object.fromEntries(Object.entries(CCOL).map(([k, c]) => [k, c[0]])))}</div>
  <div class="stnote" style="margin-top:10px">${WL('Se construiește în studioul de mobilă, cu corpuri reale: apoi poți muta, redimensiona și scoate debitarea, CNC-ul, etichetele și oferta, ca la orice proiect.', 'It is built in the furniture studio with real cabinets: then you can move, resize and export cutting lists, CNC, labels and quotes like any project.')}</div>
  <button class="btn gold wide" id="cGo" style="margin-top:14px;padding:13px">${WL('Construiește în 3D', 'Build in 3D')} →</button></div>
  <div class="stcard"><div class="sth">${WL('Bine de știut în spații comerciale', 'Good to know for commercial spaces')}</div><div class="stnote">• ${WL('Blat de tejghea la 900–1000 mm; la recepții, o zonă coborâtă la ~750 mm pentru persoane în scaun rulant.', 'Counter tops at 900–1000 mm; at receptions, a lowered section at ~750 mm for wheelchair users.')}<br>• ${WL('Rafturile înalte se ancorează în perete (anti-basculare).', 'Tall shelving must be anchored to the wall (anti-tip).')}<br>• ${WL('Pentru trafic intens: cant ABS 2 mm și balamale cu închidere lentă rezistente.', 'For heavy traffic: 2 mm ABS edging and heavy-duty soft-close hinges.')}</div></div></div></div>`;
 stBindTop(ov, () => {});
 const nm = ov.querySelector('[data-stname]'); if (nm) nm.disabled = true;
 ov.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { CS.tpl = b.dataset.t; CS.L = CTPL[CS.tpl].L; stSave('atelia.com', CS); cRender(ov); });
 stBindFields($('#cEd'), CS, () => { CS.L = stClamp(CS.L, 600, 20000); CS.H = stClamp(CS.H, 2200, 5000); stSave('atelia.com', CS); });
 $('#cGo').onclick = () => { const proj = cBuild(CS.tpl, CS.L, CS.col, CS.H); if (typeof keepCurrent === 'function') keepCurrent(); try { undoS.push(ser()); } catch (e) {} load(JSON.stringify(proj)); stClose(); LS.set('atelia.domain', 'com'); stChip(); setCam('3d'); toast(WL('Gata — mobilierul e în studio. Atinge un corp ca să-l modifici.', 'Done — the furniture is in the studio. Tap a cabinet to edit it.')); };
}
stRegister('com', {ic: '🏬', n: WL('Mobilier comercial', 'Commercial furniture'), d: WL('Tejghele, recepții, baruri, vitrine, vestiare', 'Counters, receptions, bars, displays, lockers'), open: cOpen, noBoot: 1});
