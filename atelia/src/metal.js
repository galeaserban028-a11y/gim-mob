/* ================== DOMENIUL 7: CONFECȚII METALICE (Atelia) ==================
   Scări (calcul treaptă după regula lui Blondel), balustrade (distanță între bare ≤ 10 cm)
   și porți (batante / culisante): desen cotat, listă de debitare pe profile, kilograme, preț. */
const PROF = {
 t20: ['Țeavă 20×20×2', 1.05], t40: ['Țeavă 40×40×2', 2.31], t50: ['Țeavă 50×50×3', 4.25], t6040: ['Țeavă 60×40×2', 2.93], t8040: ['Țeavă 80×40×3', 5.19], t100: ['Țeavă 100×100×3', 8.96],
 r12: [WL('Bară rotundă Ø12', 'Round bar Ø12'), .888], r16: [WL('Bară rotundă Ø16', 'Round bar Ø16'), 1.58], s12: [WL('Bară pătrată 12', 'Square bar 12'), 1.13], f405: [WL('Platbandă 40×5', 'Flat bar 40×5'), 1.57], upn: ['UPN 160', 18.8], pl4: [WL('Tablă 4 mm (per m²)', 'Plate 4 mm (per m²)'), 31.4], sh15: [WL('Tablă 1,5 mm (per m²)', 'Sheet 1.5 mm (per m²)'), 11.8]};
const MT = {stair: {n: WL('Scară', 'Staircase'), ic: '🪜'}, rail: {n: WL('Balustradă', 'Railing'), ic: '🛤️'}, gate: {n: WL('Poartă', 'Gate'), ic: '🚪'}};
const MP_DEF = {kg: 7.5, fab: 14, paint: 45, tread: 320, hinge: 85, lock: 260, wheel: 180, track: 95, motor: 2900, anchor: 12};
const MP_N = {kg: [WL('Oțel (material)', 'Steel (material)'), 'kg'], fab: [WL('Manoperă confecționare', 'Fabrication labour'), 'kg'], paint: [WL('Grund + vopsea câmp electrostatic', 'Primer + powder coat'), 'm²'], tread: [WL('Treaptă lemn masiv 40 mm', 'Solid timber tread 40 mm'), WL('buc', 'pcs')],
 hinge: [WL('Balama sudabilă reglabilă', 'Adjustable weld-on hinge'), WL('buc', 'pcs')], lock: [WL('Broască + mâner', 'Lock + handle'), WL('set', 'set')], wheel: [WL('Rolă culisantă / cărucior', 'Sliding gate roller'), WL('buc', 'pcs')], track: [WL('Șină / profil autoportant', 'Track / cantilever profile'), 'm'], motor: [WL('Automatizare (motor + telecomenzi)', 'Automation (motor + remotes)'), WL('set', 'set')], anchor: [WL('Diblu chimic / ancoră', 'Chemical anchor'), WL('buc', 'pcs')]};
let MS = null, MSel = null;
const mDef = () => ({name: WL('Confecții metalice — proiect nou', 'Metalwork — new project'), items: [], p: Object.fromEntries(Object.entries(MP_DEF).map(([k, v]) => [k, r2(v * DEF_F())])), markup: 15});
function mNew(t) { const id = nid();
 if (t === 'stair') return {id, t, name: WL('Scară interioară', 'Indoor stair'), H: 2900, W: 900, wood: true, rail: true, open: 0};
 if (t === 'rail') return {id, t, name: WL('Balustradă terasă', 'Terrace railing'), L: 4500, H: 1000, ps: 1200, inf: 'r12', top: 't6040'};
 return {id, t, name: WL('Poartă auto', 'Driveway gate'), W: 4000, H: 1600, kind: 'slide', inf: 't20', gap: 100, motor: true}; }
function mLoad() { MS = stLoad('atelia.met', mDef); MS.p = Object.assign(Object.fromEntries(Object.entries(MP_DEF).map(([k, v]) => [k, r2(v * DEF_F())])), MS.p || {}); if (!MS.items.length) MS.items.push(mNew('stair'), mNew('rail'), mNew('gate')); MSel = MSel || MS.items[0].id; }
function mSave() { stSave('atelia.met', MS); }
/* geometrie + debitare: cuts = [[profil, lungime mm, buc, denumire]] */
function mGeo(it) {
 const cuts = [], warn = [], info = {};
 if (it.t === 'stair') { const n = Math.max(2, Math.round(it.H / 175)), r = it.H / n, g = stClamp(630 - 2 * r, 220, 320), run = (n - 1) * g, len = Math.hypot(run, it.H), ang = Math.atan2(it.H, run) * 180 / Math.PI, bl = 2 * r + g;
  Object.assign(info, {n, r, g, run, len, ang, bl});
  cuts.push(['upn', Math.round(len + 100), 2, WL('Vang (grindă laterală)', 'Stringer')], ['f405', it.W - 40, (n - 1) * 2, WL('Consolă treaptă', 'Tread bracket')], ['pl4', 0, 0, '']);
  cuts.pop(); if (it.rail) { cuts.push(['t50', 1000, Math.ceil(len / 1200) + 1, WL('Stâlp mână curentă', 'Handrail post')], ['t40', Math.round(len + 200), 1, WL('Mână curentă', 'Handrail')], ['r12', 900, Math.ceil(len / 110), WL('Bară verticală', 'Baluster')]); }
  if (r > 190) warn.push(WL(`Contratreaptă ${fmtN(r, 0)} mm — peste 19 cm devine incomodă`, `Riser ${fmtN(r, 0)} mm — over 19 cm is uncomfortable`));
  if (bl < 600 || bl > 650) warn.push(WL(`Regula Blondel 2h+l = ${fmtN(bl, 0)} mm (ideal 600–650)`, `Blondel rule 2R+G = ${fmtN(bl, 0)} mm (ideal 600–650)`));
  if (it.W < 800) warn.push(WL('Lățime sub 80 cm: incomodă pentru scară principală', 'Width under 80 cm: tight for a main stair'));
  if (it.open > 0 && it.open < run * 0.75) warn.push(WL(`Golul din placă (${fmtN(it.open, 0)} mm) poate fi prea scurt pentru 2 m înălțime liberă deasupra treptelor`, `The floor opening (${fmtN(it.open, 0)} mm) may be too short for 2 m headroom`));
  if (!it.rail) warn.push(WL('Fără mână curentă: obligatorie de regulă la scări peste câteva trepte', 'No handrail: usually required beyond a few steps')); }
 else if (it.t === 'rail') { const posts = Math.ceil(it.L / it.ps) + 1, span = it.L / (posts - 1), bars = it.inf === 'f405' ? 0 : Math.ceil(it.L / 110), rows = it.inf === 'f405' ? Math.ceil((it.H - 150) / 120) : 0;
  Object.assign(info, {posts, span, bars});
  cuts.push(['t50', it.H + 100, posts, WL('Stâlp (cu talpă)', 'Post (with base plate)')], [it.top, Math.round(it.L), 1, WL('Mână curentă', 'Handrail')], ['t20', Math.round(it.L), 1, WL('Riglă jos', 'Bottom rail')]);
  if (bars) cuts.push([it.inf, it.H - 150, bars, WL('Bară verticală', 'Baluster')]); if (rows) cuts.push(['f405', Math.round(span - 50), rows * (posts - 1), WL('Platbandă orizontală', 'Horizontal flat bar')]);
  if (it.H < 900) warn.push(WL('Înălțime sub 90 cm: sub valorile uzuale pentru balustrade', 'Height under 90 cm: below usual railing values'));
  if (it.inf === 'f405') warn.push(WL('Elementele orizontale pot fi „cățărate” de copii — evită-le unde sunt copii mici', 'Horizontal infill is climbable by children — avoid where small children are present'));
  if (it.ps > 1500) warn.push(WL('Stâlpi la peste 1,5 m: mâna curentă se poate deforma', 'Posts over 1.5 m apart: the handrail may deflect')); }
 else { const leaves = it.kind === 'double' ? 2 : 1, lw = it.kind === 'slide' ? it.W + 400 : it.W / leaves - 20, h = it.H, pitch = 20 + it.gap, bars = it.inf === 'sh15' ? 0 : Math.floor((lw - 120) / pitch);
  Object.assign(info, {leaves, lw, bars});
  for (let i = 0; i < leaves; i++) { cuts.push(['t6040', Math.round(lw), 2, WL('Ramă orizontală', 'Frame horizontal')], ['t6040', h - 80, 2, WL('Ramă verticală', 'Frame vertical')], ['t40', Math.round(lw - 120), 1, WL('Traversă mijloc', 'Mid rail')]);
   if (bars) cuts.push([it.inf, h - 80, bars, WL('Umplutură', 'Infill')]); }
  cuts.push(['t100', h + 700, leaves === 2 || it.kind === 'slide' ? 2 : 2, WL('Stâlp poartă (cu încastrare)', 'Gate post (embedded)')]);
  if (it.kind === 'slide') cuts.push(['t8040', Math.round(it.W * .5), 1, WL('Contragreutate culisantă', 'Cantilever tail')]);
  if (it.gap > 100) warn.push(WL('Spații peste 10 cm între bare: un copil se poate prinde', 'Gaps over 10 cm between bars: a child can get stuck'));
  if (it.kind !== 'slide' && it.W / leaves > 2500) warn.push(WL('Canat batant peste 2,5 m: greu și se lasă — ia în calcul culisanta', 'Swing leaf over 2.5 m: heavy and sags — consider a sliding gate')); }
 let kg = 0, m2 = 0; for (const [pf, L, q] of cuts) { const w = PROF[pf][1]; if (pf === 'pl4' || pf === 'sh15') { kg += w * L / 1000 * q; } else { kg += w * L / 1000 * q; m2 += L / 1000 * q * (pf.startsWith('r') ? .045 : pf === 'upn' ? .62 : pf === 't100' ? .4 : pf === 't8040' || pf === 't6040' ? .22 : pf === 't50' ? .2 : pf === 't40' ? .16 : .1); } }
 if (it.t === 'gate' && it.inf === 'sh15') { const a = (info.lw / 1000) * (it.H - 80) / 1000 * info.leaves; kg += a * PROF.sh15[1]; m2 += a * 2; }
 if (it.t === 'stair') m2 += 0;
 return {cuts, warn, info, kg, m2};
}
function mCalc(it) {
 const G = mGeo(it), p = MS.p, rows = [], g = it.name, add = (k, q, note) => { if (q > 0) rows.push({g, n: MP_N[k][0], q: Math.round(q * 100) / 100, u: MP_N[k][1], pu: p[k], pk: k, note}); };
 add('kg', G.kg * 1.05, WL('+5% pierderi la debitare', '+5% cutting waste')); add('fab', G.kg); add('paint', G.m2);
 if (it.t === 'stair') { if (it.wood) add('tread', G.info.n - 1); add('anchor', 8); }
 if (it.t === 'rail') add('anchor', G.info.posts * 4);
 if (it.t === 'gate') { if (it.kind === 'slide') { add('wheel', 2); add('track', it.W * 1.5 / 1000); } else add('hinge', 2 * G.info.leaves); add('lock', 1); if (it.motor) add('motor', 1); }
 return rows;
}
const mAll = () => MS.items.flatMap(mCalc);
/* desen cotat */
function mDraw(cv, it, light) {
 const dpr = cv._dpr || 1, x = cv.getContext('2d'); x.setTransform(dpr, 0, 0, dpr, 0, 0); const Wc = cv.width / dpr, Hc = cv.height / dpr, G = mGeo(it);
 x.fillStyle = light ? '#fff' : '#121417'; x.fillRect(0, 0, Wc, Hc); const steel = light ? '#333' : '#c9c4ba', acc = '#c9a55a';
 const fitK = (w, h) => Math.min((Wc - 140) / w, (Hc - 120) / h);
 if (it.t === 'stair') { const {n, r, g, run} = G.info, k = fitK(run + 400, it.H + 300), ox = 80, oy = Hc - 60; const P = (X, Y) => [ox + X * k, oy - Y * k];
  x.strokeStyle = light ? '#bbb' : '#444'; x.beginPath(); x.moveTo(...P(-200, 0)); x.lineTo(...P(run + 400, 0)); x.moveTo(...P(run, it.H)); x.lineTo(...P(run + 400, it.H)); x.stroke();
  x.fillStyle = light ? '#8a6a4a' : '#9b7048'; for (let i = 1; i < n; i++) { const [a, b] = P((i - 1) * g, i * r); x.fillRect(a - 4, b - 6, g * k + 8, 6); }
  x.strokeStyle = steel; x.lineWidth = Math.max(3, 160 * k); x.beginPath(); x.moveTo(...P(0, 0)); x.lineTo(...P(run, it.H)); x.stroke(); x.lineWidth = 1;
  if (it.rail) { x.strokeStyle = acc; x.lineWidth = 2; x.beginPath(); x.moveTo(...P(0, 900)); x.lineTo(...P(run, it.H + 900)); x.stroke(); x.lineWidth = 1; }
  x.fillStyle = light ? '#222' : '#ddd'; stDim(x, ...P(0, 0), ...P(run, 0), `${fmtN(run, 0)} mm`, 30, 12); stDim(x, ...P(run + 250, 0), ...P(run + 250, it.H), `${fmtN(it.H, 0)} mm`, -30, 12);
  x.font = '600 13px Inter,Arial'; x.fillStyle = acc; x.fillText(`${n} ${WL('contratrepte', 'risers')} × ${fmtN(r, 1)} mm · ${WL('treaptă', 'going')} ${fmtN(g, 0)} mm · ${fmtN(G.info.ang, 1)}°`, 20, 26); }
 else if (it.t === 'rail') { const k = fitK(it.L, it.H + 200), ox = 70, oy = Hc - 60, P = (X, Y) => [ox + X * k, oy - Y * k];
  x.strokeStyle = light ? '#bbb' : '#444'; x.beginPath(); x.moveTo(...P(-100, 0)); x.lineTo(...P(it.L + 100, 0)); x.stroke(); x.strokeStyle = steel;
  const {posts, span} = G.info; for (let i = 0; i < posts; i++) { x.lineWidth = Math.max(2, 50 * k); x.beginPath(); x.moveTo(...P(i * span, 0)); x.lineTo(...P(i * span, it.H)); x.stroke(); }
  x.lineWidth = Math.max(2, 50 * k); x.beginPath(); x.moveTo(...P(0, it.H)); x.lineTo(...P(it.L, it.H)); x.stroke(); x.lineWidth = Math.max(1, 20 * k); x.beginPath(); x.moveTo(...P(0, 100)); x.lineTo(...P(it.L, 100)); x.stroke();
  x.lineWidth = 1; if (it.inf === 'f405') { for (let y = 220; y < it.H - 60; y += 120) { x.beginPath(); x.moveTo(...P(0, y)); x.lineTo(...P(it.L, y)); x.stroke(); } } else for (let X = 55; X < it.L; X += 110) { x.beginPath(); x.moveTo(...P(X, 100)); x.lineTo(...P(X, it.H)); x.stroke(); }
  x.fillStyle = light ? '#222' : '#ddd'; stDim(x, ...P(0, 0), ...P(it.L, 0), `${fmtN(it.L, 0)} mm`, 30, 12); stDim(x, ...P(it.L + 80, 0), ...P(it.L + 80, it.H), `${fmtN(it.H, 0)}`, -30, 12);
  x.font = '600 13px Inter,Arial'; x.fillStyle = acc; x.fillText(`${posts} ${WL('stâlpi', 'posts')} · ${WL('deschidere', 'span')} ${fmtN(span, 0)} mm · ${WL('spațiu între bare', 'bar gap')} ${it.inf === 'f405' ? '—' : fmtN(110 - (it.inf === 'r16' ? 16 : 12), 0) + ' mm'}`, 20, 26); }
 else { const {leaves, lw} = G.info, tot = it.kind === 'slide' ? it.W + it.W * .5 : it.W, k = fitK(tot + 300, it.H + 300), ox = 70, oy = Hc - 60, P = (X, Y) => [ox + X * k, oy - Y * k];
  x.strokeStyle = light ? '#bbb' : '#444'; x.beginPath(); x.moveTo(...P(-150, 0)); x.lineTo(...P(tot + 150, 0)); x.stroke();
  x.fillStyle = steel; x.fillRect(...P(-100, it.H + 100), 100 * k, (it.H + 100) * k); x.fillRect(...P(it.W, it.H + 100), 100 * k, (it.H + 100) * k);
  for (let l = 0; l < leaves; l++) { const x0 = it.kind === 'slide' ? 0 : l * (lw + 20) + 10, w = it.kind === 'slide' ? it.W + it.W * .5 - 50 : lw;
   x.strokeStyle = steel; x.lineWidth = Math.max(2, 60 * k); x.strokeRect(...P(x0, it.H - 30), w * k, (it.H - 80) * k); x.lineWidth = 1;
   if (it.inf === 'sh15') { x.fillStyle = light ? '#9aa0a6' : '#5b5f66'; x.fillRect(...P(x0 + 30, it.H - 60), (w - 60) * k, (it.H - 140) * k); }
   else for (let X = x0 + 60; X < x0 + w - 40; X += 20 + it.gap) { x.beginPath(); x.moveTo(...P(X, 80)); x.lineTo(...P(X, it.H - 60)); x.stroke(); }
   if (it.kind !== 'slide') { x.strokeStyle = acc; x.setLineDash([6, 5]); x.beginPath(); x.moveTo(...P(x0 + (l ? 0 : w), 50)); x.lineTo(...P(x0 + (l ? w : 0), it.H / 2)); x.lineTo(...P(x0 + (l ? 0 : w), it.H - 50)); x.stroke(); x.setLineDash([]); } }
  x.fillStyle = light ? '#222' : '#ddd'; stDim(x, ...P(0, 0), ...P(it.W, 0), `${fmtN(it.W, 0)} mm ${WL('gol', 'clear')}`, 30, 12); stDim(x, ...P(-200, 0), ...P(-200, it.H), `${fmtN(it.H, 0)}`, 30, 12);
  x.font = '600 13px Inter,Arial'; x.fillStyle = acc; x.fillText(`${it.kind === 'slide' ? WL('Culisantă autoportantă', 'Cantilever sliding') : leaves === 2 ? WL('Batantă 2 canate', 'Double swing') : WL('Batantă 1 canat', 'Single swing')} · ${fmtN(G.kg, 0)} kg`, 20, 26); }
}
/* interfață */
function mOpen(ov) { mLoad(); mRender(ov); }
function mRender(ov) {
 const it = MS.items.find(i => i.id === MSel) || MS.items[0], rows = mAll(), t = stRowsTotal(rows) * (1 + MS.markup / 100), G = it ? mGeo(it) : null;
 ov.innerHTML = stTop(WL('⚙️ Confecții metalice', '⚙️ Metalwork'), MS.name, `<button class="ckb" id="mCut">${WL('Debitare CSV', 'Cut list CSV')}</button><button class="btn gold" id="mPDF">${WL('Ofertă + desene PDF', 'Quote + drawings PDF')}</button>`, money(vatInfo(t).gross))
 + `<div class="stbody"><div class="stside"><div class="sth">${WL('Lucrări', 'Jobs')}</div><div class="stlist">${MS.items.map(i => `<button class="stitem${i === it ? ' on' : ''}" data-i="${i.id}"><span>${MT[i.t].ic} ${esc(i.name)}<small>${fmtN(mGeo(i).kg, 0)} kg</small></span><b>${money(stRowsTotal(mCalc(i)))}</b></button>`).join('')}</div>
  <div class="stcat">${Object.entries(MT).map(([k, d]) => `<button data-add="${k}"><span>${d.ic}</span>+ ${esc(d.n)}</button>`).join('')}</div><div class="stgrid">${stNum('markup', WL('Adaos (%)', 'Markup (%)'), MS.markup)}</div></div>
 <div class="stmain"><div class="stview"><canvas id="mDraw"></canvas></div><div class="stbot"><div class="sth">${WL('Listă de debitare', 'Cut list')}</div><div class="sttabw"><table class="sttab"><thead><tr><th>${WL('Profil', 'Profile')}</th><th>${WL('Reper', 'Part')}</th><th class="num">${WL('Lungime', 'Length')}</th><th class="num">${WL('Buc', 'Qty')}</th><th class="num">kg</th></tr></thead><tbody>${G ? G.cuts.map(([pf, L, q, n]) => `<tr><td>${esc(PROF[pf][0])}</td><td>${esc(n)}</td><td class="num">${L} mm</td><td class="num">${q}</td><td class="num">${fmtN(PROF[pf][1] * L / 1000 * q, 1)}</td></tr>`).join('') : ''}</tbody></table></div><div class="sth" style="margin-top:10px">${WL('Materiale și manoperă', 'Materials & labour')}</div><div class="sttabw">${stTable(it ? mCalc(it) : [], true)}</div></div></div>
 <div class="stright">${it ? mEditor(it, G) : ''}</div></div>`;
 stBindTop(ov, v => { MS.name = v; mSave(); });
 ov.querySelectorAll('[data-i]').forEach(b => b.onclick = () => { MSel = b.dataset.i; mRender(ov); });
 ov.querySelectorAll('[data-add]').forEach(b => b.onclick = () => { const n = mNew(b.dataset.add); MS.items.push(n); MSel = n.id; mSave(); mRender(ov); });
 stBindFields(ov.querySelector('.stside .stgrid'), MS, () => { MS.markup = stClamp(MS.markup, 0, 300); mSave(); mRender(ov); }, ['markup']);
 stBindPrices(ov, MS.p, () => { mSave(); mRender(ov); });
 $('#mCut').onclick = () => mCutCSV().catch(e => toast(e.message));
 $('#mPDF').onclick = () => mPDF().catch(e => toast(e.message));
 if (it) { const ed = $('#mEd'); stBindFields(ed, it, () => { if (it.t === 'stair') { it.H = stClamp(it.H, 400, 6000); it.W = stClamp(it.W, 500, 2000); } if (it.t === 'rail') { it.L = stClamp(it.L, 300, 60000); it.H = stClamp(it.H, 500, 1500); it.ps = stClamp(it.ps, 500, 2500); } if (it.t === 'gate') { it.W = stClamp(it.W, 800, 10000); it.H = stClamp(it.H, 800, 3000); it.gap = stClamp(it.gap, 20, 250); } mSave(); mRender(ov); }, ['H', 'W', 'L', 'ps', 'gap', 'open']);
  $('#mDel').onclick = () => { MS.items = MS.items.filter(i => i !== it); MSel = MS.items[0] && MS.items[0].id; mSave(); mRender(ov); };
  const cv = $('#mDraw'); stFit2D(cv, () => mDraw(cv, it)); }
}
function mEditor(it, G) {
 const f = [stTxt('name', WL('Nume', 'Name'), it.name)];
 if (it.t === 'stair') f.push(stNum('H', WL('Înălțime de urcat (mm)', 'Total rise (mm)'), it.H), stNum('W', WL('Lățime scară (mm)', 'Stair width (mm)'), it.W), stNum('open', WL('Gol în placă (mm, opțional)', 'Floor opening (mm, optional)'), it.open || 0), stChk('wood', WL('Trepte lemn masiv', 'Timber treads'), it.wood), stChk('rail', WL('Mână curentă', 'Handrail'), it.rail));
 if (it.t === 'rail') f.push(stNum('L', WL('Lungime (mm)', 'Length (mm)'), it.L), stNum('H', WL('Înălțime (mm)', 'Height (mm)'), it.H), stNum('ps', WL('Distanță stâlpi (mm)', 'Post spacing (mm)'), it.ps), stSel('inf', WL('Umplutură', 'Infill'), it.inf, {r12: PROF.r12[0], r16: PROF.r16[0], s12: PROF.s12[0], f405: WL('Platbandă orizontală', 'Horizontal flat bar')}), stSel('top', WL('Mână curentă', 'Handrail'), it.top, {t6040: PROF.t6040[0], t40: PROF.t40[0], t50: PROF.t50[0]}));
 if (it.t === 'gate') f.push(stNum('W', WL('Lățime gol (mm)', 'Clear width (mm)'), it.W), stNum('H', WL('Înălțime (mm)', 'Height (mm)'), it.H), stSel('kind', WL('Tip', 'Type'), it.kind, {slide: WL('Culisantă', 'Sliding'), single: WL('Batantă 1 canat', 'Single swing'), double: WL('Batantă 2 canate', 'Double swing')}), stSel('inf', WL('Umplutură', 'Infill'), it.inf, {t20: PROF.t20[0], s12: PROF.s12[0], sh15: WL('Tablă plină', 'Solid sheet')}), it.inf !== 'sh15' ? stNum('gap', WL('Spațiu între bare (mm)', 'Gap between bars (mm)'), it.gap) : '', stChk('motor', WL('Automatizare', 'Automation'), it.motor));
 const I = G.info, k = it.t === 'stair' ? `<div class="stkpi"><div><b>${I.n} × ${fmtN(I.r, 1)}</b><small>${WL('contratrepte (mm)', 'risers (mm)')}</small></div><div><b>${fmtN(I.g, 0)} mm</b><small>${WL('lățime treaptă', 'going')}</small></div><div><b>${fmtN(I.run / 1000, 2)} m</b><small>${WL('lungime în plan', 'run')}</small></div><div><b>${fmtN(I.ang, 1)}°</b><small>${WL('înclinare', 'pitch')}</small></div></div>` : `<div class="stkpi"><div><b>${fmtN(G.kg, 0)} kg</b><small>${WL('oțel', 'steel')}</small></div><div><b>${fmtN(G.m2, 1)} m²</b><small>${WL('de vopsit', 'to coat')}</small></div></div>`;
 return `<div class="sth">${MT[it.t].ic} ${esc(MT[it.t].n)}</div><div class="stgrid" id="mEd">${f.join('')}</div>${k}${G.warn.map(w => `<div class="stwarn">${esc(w)}</div>`).join('') || `<div class="stwarn ok">${WL('Dimensiunile sunt în valorile uzuale', 'Dimensions are within usual values')}</div>`}<div class="ckbtns"><button class="ckb" id="mDel">${WL('Șterge', 'Delete')}</button></div>`;
}
async function mCutCSV() {
 const rows = []; MS.items.forEach(i => mGeo(i).cuts.forEach(([pf, L, q, n]) => rows.push({g: i.name, n: `${PROF[pf][0]} — ${n} — ${L} mm`, q, u: WL('buc', 'pcs'), pu: 0, note: `${fmtN(PROF[pf][1] * L / 1000 * q, 2)} kg`})));
 await stCSV(`Atelia_${WL('debitare_metal', 'metal_cut_list')}.csv`, rows);
}
async function mPDF() {
 const imgs = MS.items.map(i => { const c = document.createElement('canvas'); c.width = 2070; c.height = 1196; c._dpr = 2.3; mDraw(c, i, true); return {c, t: `${i.name} — ${fmtN(mGeo(i).kg, 0)} kg`}; });
 const rows = mAll(), mk = stRowsTotal(rows) * MS.markup / 100;
 await stPDF(MS.name, WL('Ofertă confecții metalice — ', 'Metalwork quote — ') + MS.name, MS.items.map(i => i.name).join(' · '), imgs, rows.concat(mk > 0 ? [{g: WL('Organizare, transport, profit', 'Overheads, transport, profit'), n: WL(`Adaos ${MS.markup}%`, `Markup ${MS.markup}%`), q: 1, u: '-', pu: mk}] : []),
  [WL('Greutățile sunt teoretice (tabele de profile). Prinderile, sudurile și verificarea la încărcări se fac de executant conform normelor în vigoare.', 'Weights are theoretical (profile tables). Fixings, welds and load checks are the fabricator’s responsibility under applicable standards.')]);
}
stRegister('met', {ic: '⚙️', n: WL('Confecții metalice', 'Metalwork'), d: WL('Scări, balustrade, porți · debitare și kg', 'Stairs, railings, gates · cut list and kg'), open: mOpen,
 convert: f => { const s = stLoad('atelia.met', mDef); for (const k in s.p) s.p[k] = r2(s.p[k] * f); stSave('atelia.met', s); if (MS) MS = s; }});
