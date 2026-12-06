/* ============ Confecții metalice — nivel profesional (extensie) ============
   1) Mai multe profile uzuale (țevi, corniere, IPE, HEA, UPN, platbande).
   2) Lucrări noi: copertină / carport și „listă liberă de piese” (orice confecție, scrisă rând cu rând).
   3) Optimizare pe bare de 6 m: câte bare cumperi din fiecare profil, cum le tai și cât e rest. */
Object.assign(PROF, {
 t30: ['Țeavă 30×30×2', 1.70], t6060: ['Țeavă 60×60×3', 5.19], t8080: ['Țeavă 80×80×3', 7.07], t12080: ['Țeavă 120×80×4', 11.7],
 l40: [WL('Cornier 40×40×4', 'Angle 40×40×4'), 2.42], l50: [WL('Cornier 50×50×5', 'Angle 50×50×5'), 3.77],
 ipe100: ['IPE 100', 8.1], ipe120: ['IPE 120', 10.4], ipe160: ['IPE 160', 15.8], hea100: ['HEA 100', 16.7],
 upn80: ['UPN 80', 8.64], upn100: ['UPN 100', 10.6], upn120: ['UPN 120', 13.4],
 f305: [WL('Platbandă 30×5', 'Flat bar 30×5'), 1.18], f505: [WL('Platbandă 50×5', 'Flat bar 50×5'), 1.96], r10: [WL('Bară rotundă Ø10', 'Round bar Ø10'), .617]
});
const MPERI = {t30: .12, t6060: .24, t8080: .32, t12080: .4, l40: .16, l50: .2, ipe100: .4, ipe120: .48, ipe160: .62, hea100: .56, upn80: .31, upn100: .37, upn120: .43, f305: .07, f505: .11, r10: .031};
const MSHEET = new Set(['pl4', 'sh15']);
Object.assign(MT, {carport: {n: WL('Copertină / carport', 'Canopy / carport'), ic: '🏠'}, free: {n: WL('Listă liberă de piese', 'Free parts list'), ic: '📋'}});

{ const _mNew = mNew;
  mNew = function (t) {
   if (t === 'carport') return {id: nid(), t, name: WL('Carport 2 mașini', 'Double carport'), W: 5500, L: 5000, H: 2400, roofT: 'sh15'};
   if (t === 'free') return {id: nid(), t, name: WL('Confecție la comandă', 'Custom fabrication'), rows: [{pf: 't40', L: 1200, q: 4, n: WL('Picior', 'Leg')}, {pf: 't30', L: 800, q: 4, n: WL('Traversă', 'Rail')}]};
   return _mNew(t);
  }; }

{ const _mGeo = mGeo;
  mGeo = function (it) {
   if (it.t !== 'carport' && it.t !== 'free') {
    const G = _mGeo(it);
    for (const [pf, L, q] of G.cuts) if (MPERI[pf]) G.m2 += L / 1000 * q * MPERI[pf] - L / 1000 * q * .16;  // corectăm suprafața de vopsit pentru profilele noi
    return G;
   }
   const cuts = [], warn = [], info = {};
   if (it.t === 'carport') {
    const nx = Math.max(2, Math.ceil(it.W / 3000) + 1), ny = Math.max(2, Math.ceil(it.L / 3000) + 1), posts = nx * ny, purl = Math.ceil(it.L / 900) + 1;
    Object.assign(info, {posts, purl, area: it.W * it.L / 1e6});
    cuts.push(['t100', it.H + 600, posts, WL('Stâlp (cu încastrare 60 cm)', 'Post (60 cm embedded)')], ['t12080', Math.round(it.L + 300), nx, WL('Grindă principală', 'Main beam')],
     ['t6040', Math.round(it.W + 300), purl, WL('Pană acoperiș', 'Roof purlin')], ['l40', 900, (posts) * 2, WL('Contravântuire colț', 'Corner brace')]);
    if (it.W / (nx - 1) > 3200 || it.L / (ny - 1) > 3200) warn.push(WL('Deschideri peste 3,2 m: verifică grinda cu un inginer', 'Spans over 3.2 m: have the beam checked by an engineer'));
    if (it.H < 2200) warn.push(WL('Sub 2,2 m: mașinile înalte (SUV, dube) pot atinge structura', 'Under 2.2 m: tall vehicles may hit the structure'));
    warn.push(WL('Structurile acoperite cer de obicei autorizație și calcul la zăpadă/vânt', 'Roofed structures usually need a permit and snow/wind calculation'));
   } else {
    for (const r of it.rows || []) if (PROF[r.pf] && r.q > 0) cuts.push([r.pf, Math.max(0, Math.round(r.L)), Math.round(r.q), r.n || '']);
    info.rows = (it.rows || []).length;
   }
   let kg = 0, m2 = 0;
   for (const [pf, L, q] of cuts) { const w = PROF[pf][1]; kg += w * L / 1000 * q; if (!MSHEET.has(pf)) m2 += L / 1000 * q * (MPERI[pf] || (pf.startsWith('r') ? .045 : .16)); else m2 += L / 1000 * q * 2; }
   if (it.t === 'carport') { const a = (it.W + 300) * (it.L + 300) / 1e6; info.sheet = a; kg += a * PROF[it.roofT || 'sh15'][1]; m2 += a * 2; }
   return {cuts, warn, info, kg, m2};
  }; }

{ const _mCalc = mCalc;
  mCalc = function (it) {
   const rows = _mCalc(it);
   if (it.t === 'carport') { const p = MS.p; rows.push({g: it.name, n: WL('Ancore chimice M12', 'M12 chemical anchors'), q: mGeo(it).info.posts * 4, u: WL('buc', 'pcs'), pu: p.anchor, pk: 'anchor'}); }
   return rows;
  }; }

/* desen pentru lucrările noi */
{ const _mDraw = mDraw;
  mDraw = function (cv, it, light) {
   if (it.t !== 'carport' && it.t !== 'free') return _mDraw(cv, it, light);
   const dpr = cv._dpr || 1, x = cv.getContext('2d'); x.setTransform(dpr, 0, 0, dpr, 0, 0); const W = cv.width / dpr, H = cv.height / dpr;
   x.fillStyle = light ? '#fff' : '#121417'; x.fillRect(0, 0, W, H); const ink = light ? '#222' : '#ddd', st = light ? '#555' : '#c9a55a';
   if (it.t === 'carport') {
    const G = mGeo(it), pad = 60, k = Math.min((W / 2 - pad * 1.5) / (it.W + 600), (H - pad * 2) / (it.H + 900)), bx = pad, by = H - pad;
    x.strokeStyle = st; x.lineWidth = 2; x.fillStyle = light ? '#ddd' : '#2a2d31';
    const nx = Math.max(2, Math.ceil(it.W / 3000) + 1);
    for (let i = 0; i < nx; i++) { const px = bx + 300 * k + (it.W * k) * i / (nx - 1); x.fillRect(px - 50 * k, by - it.H * k, 100 * k, it.H * k); x.strokeRect(px - 50 * k, by - it.H * k, 100 * k, it.H * k); }
    x.fillRect(bx, by - it.H * k - 120 * k, (it.W + 600) * k, 120 * k); x.strokeRect(bx, by - it.H * k - 120 * k, (it.W + 600) * k, 120 * k);
    x.strokeStyle = light ? '#999' : '#555'; x.beginPath(); x.moveTo(bx - 20, by); x.lineTo(bx + (it.W + 600) * k + 20, by); x.stroke();
    x.fillStyle = ink; stDim(x, bx + 300 * k, by + 24, bx + (300 + it.W) * k, by + 24, `${fmtN(it.W, 0)} mm`, 14, 12); stDim(x, bx - 26, by, bx - 26, by - it.H * k, `${fmtN(it.H, 0)}`, -14, 12);
    x.font = '600 13px Inter,Arial'; x.fillStyle = ink; x.textAlign = 'left';
    const tx = W / 2 + 10; [[WL('Vedere din față', 'Front view'), ''], [WL('Stâlpi', 'Posts'), `${G.info.posts} × ${PROF.t100[0]}`], [WL('Pane', 'Purlins'), `${G.info.purl} × ${PROF.t6040[0]}`], [WL('Acoperire', 'Roofing'), `${fmtN(G.info.sheet, 1)} m² ${PROF[it.roofT || 'sh15'][0].replace(/ \(.*\)/, '')}`], [WL('Greutate', 'Weight'), `${fmtN(G.kg, 0)} kg`], [WL('Suprafață acoperită', 'Covered area'), `${fmtN(G.info.area, 1)} m²`]]
     .forEach(([a, b], i) => { x.fillStyle = i ? (light ? '#666' : '#9a9384') : st; x.fillText(a, tx, 50 + i * 30); x.fillStyle = ink; x.fillText(b, tx + 170, 50 + i * 30); });
   } else {
    const rows = (it.rows || []).filter(r => PROF[r.pf]); const maxL = Math.max(1000, ...rows.map(r => r.L)), k = (W - 260) / maxL; x.font = '600 12px Inter,Arial'; x.textBaseline = 'middle';
    rows.slice(0, Math.floor((H - 40) / 34)).forEach((r, i) => { const y = 30 + i * 34; x.fillStyle = light ? '#ccc' : '#3a3f45'; x.fillRect(20, y - 8, r.L * k, 16); x.strokeStyle = st; x.strokeRect(20, y - 8, r.L * k, 16);
     x.fillStyle = ink; x.textAlign = 'left'; x.fillText(`${r.q} × ${PROF[r.pf][0]} · ${fmtN(r.L, 0)} mm ${r.n ? '· ' + r.n : ''}`, 20 + Math.min(r.L * k, W - 520) + 10, y); });
   }
  }; }

/* editor pentru lucrările noi */
{ const _mEditor = mEditor;
  mEditor = function (it, G) {
   if (it.t !== 'carport' && it.t !== 'free') return _mEditor(it, G);
   const pfOpt = Object.fromEntries(Object.entries(PROF).map(([k, v]) => [k, v[0]]));
   let f = [stTxt('name', WL('Nume', 'Name'), it.name)];
   if (it.t === 'carport') f.push(stNum('W', WL('Lățime (mm)', 'Width (mm)'), it.W), stNum('L', WL('Adâncime (mm)', 'Depth (mm)'), it.L), stNum('H', WL('Înălțime liberă (mm)', 'Clear height (mm)'), it.H), stSel('roofT', WL('Acoperire', 'Roofing'), it.roofT || 'sh15', {sh15: PROF.sh15[0], pl4: PROF.pl4[0]}));
   const rowsHtml = it.t === 'free' ? `<div class="sth">${WL('Piese', 'Parts')}</div><div id="mFree">${(it.rows || []).map((r, i) => `<div class="stgrid mfr" data-row="${i}">${stSel('pf', WL('Profil', 'Profile'), r.pf, pfOpt)}${stNum('L', WL('Lungime (mm)', 'Length (mm)'), r.L)}${stNum('q', WL('Bucăți', 'Qty'), r.q)}${stTxt('n', WL('Reper', 'Part'), r.n)}<button class="ckb" data-rdel="${i}">✕</button></div>`).join('')}</div><button class="ckb" id="mFreeAdd" style="display:block;width:100%;height:auto;min-height:0;flex:none;margin:8px 0">+ ${WL('Adaugă piesă', 'Add part')}</button>` : '';
   return `<div class="sth">${MT[it.t].ic} ${esc(MT[it.t].n)}</div><div class="stgrid" id="mEd">${f.join('')}</div>${rowsHtml}
    <div class="stkpi"><div><b>${fmtN(G.kg, 0)} kg</b><small>${WL('oțel', 'steel')}</small></div><div><b>${fmtN(G.m2, 1)} m²</b><small>${WL('de vopsit', 'to paint')}</small></div></div>
    ${G.warn.map(w => `<div class="stwarn">${esc(w)}</div>`).join('')}<div class="ckbtns" style="margin-top:10px"><button class="ckb" id="mDel">${WL('Șterge lucrarea', 'Delete job')}</button></div>`;
  }; }

/* optimizare pe bare (FFD, tăietură 3 mm) */
function mBars(stock = 6000, kerf = 3) {
 const by = {};
 MS.items.forEach(i => mGeo(i).cuts.forEach(([pf, L, q]) => { if (MSHEET.has(pf) || !L) return; for (let n = 0; n < q; n++) (by[pf] = by[pf] || []).push(L); }));
 const out = [];
 for (const [pf, list] of Object.entries(by)) {
  const bars = [], long = []; list.sort((a, b) => b - a);
  for (const L of list) { if (L > stock) { long.push(L); continue; } let b = bars.find(b => b.free >= L + (b.cuts.length ? kerf : 0)); if (!b) { b = {cuts: [], free: stock}; bars.push(b); } b.free -= L + (b.cuts.length ? kerf : 0); b.cuts.push(L); }
  const used = list.reduce((s, v) => s + v, 0), tot = bars.length * stock + long.reduce((s, v) => s + Math.ceil(v / stock) * stock, 0), nLong = long.reduce((s, v) => s + Math.ceil(v / stock), 0);
  out.push({pf, bars, long, n: bars.length + nLong, waste: tot ? (1 - used / tot) * 100 : 0, kg: (bars.length + nLong) * stock / 1000 * PROF[pf][1]});
 }
 return out.sort((a, b) => b.kg - a.kg);
}
function mBarsHtml() {
 const B = mBars(MS.stock || 6000);
 if (!B.length) return '';
 const S = MS.stock || 6000;
 return `<div class="sth" style="margin-top:14px">${WL('Optimizare pe bare de', 'Bar optimisation —')} <input class="inp" id="mStock" type="number" value="${S}" style="width:90px;display:inline-block;padding:4px 8px"> mm</div>
 <div class="sttabw"><table class="sttab"><thead><tr><th>${WL('Profil', 'Profile')}</th><th class="num">${WL('Bare de cumpărat', 'Bars to buy')}</th><th class="num">${WL('Rest', 'Waste')}</th><th>${WL('Cum tai', 'Cutting plan')}</th></tr></thead><tbody>
 ${B.map(b => `<tr><td>${esc(PROF[b.pf][0])}</td><td class="num"><b>${b.n}</b></td><td class="num">${fmtN(b.waste, 0)}%</td><td><div class="mbars">${b.bars.slice(0, 6).map(bar => `<div class="mbar">${bar.cuts.map(c => `<i style="width:${c / S * 100}%" title="${c} mm">${c / S > .12 ? c : ''}</i>`).join('')}</div>`).join('')}${b.bars.length > 6 ? `<small>+${b.bars.length - 6} ${WL('bare', 'bars')}</small>` : ''}${b.long.length ? `<small>${b.long.length} ${WL('piese mai lungi decât bara (se îmbină)', 'parts longer than a bar (spliced)')}</small>` : ''}</div></td></tr>`).join('')}
 </tbody></table></div>`;
}
{ const _mRender = mRender;
  mRender = function (ov) {
   const r = _mRender(ov);
   try {
    const bot = ov.querySelector('.stbot'); if (bot && MS) { const d = document.createElement('div'); d.innerHTML = mBarsHtml(); bot.appendChild(d);
     const s = $('#mStock'); if (s) s.onchange = () => { MS.stock = stClamp(+s.value || 6000, 1000, 12000); mSave(); mRender(ov); }; }
    const it = MS.items.find(i => i.id === MSel);
    if (it && it.t === 'free') {
     $$('#mFree [data-row]').forEach(row => { const i = +row.dataset.row; row.querySelectorAll('[data-f]').forEach(inp => inp.onchange = () => { const k = inp.dataset.f, R = it.rows[i]; R[k] = k === 'pf' || k === 'n' ? cleanTxt(inp.value, 40) : Math.max(0, +String(inp.value).replace(',', '.') || 0); mSave(); mRender(ov); }); });
     $$('#mFree [data-rdel]').forEach(b => b.onclick = () => { it.rows.splice(+b.dataset.rdel, 1); mSave(); mRender(ov); });
     const a = $('#mFreeAdd'); if (a) a.onclick = () => { it.rows.push({pf: 't40', L: 1000, q: 1, n: ''}); mSave(); mRender(ov); };
    }
   } catch (e) {}
   return r;
  }; }
{ const st = document.createElement('style'); st.textContent = `
.mbars{display:flex;flex-direction:column;gap:3px;min-width:180px}
.mbar{display:flex;height:16px;background:#2b2620;border:1px solid #4a3f2c;border-radius:3px;overflow:hidden}
.mbar i{display:block;height:100%;background:#c9a55a;border-right:2px solid #121417;font:600 9px/16px Inter,Arial;color:#14110b;text-align:center;font-style:normal;overflow:hidden}
.mbars small{color:var(--mut);font-size:10px}
.mfr{grid-template-columns:1.4fr 1fr .7fr 1fr auto!important;align-items:end}
@media(max-width:720px){.mfr{grid-template-columns:1fr 1fr!important}}`; document.head.appendChild(st); }
