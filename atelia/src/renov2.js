/* ============ Renovări — nivel profesional (extensie) ============
   1) Lucrări noi: tencuieli, șapă autonivelantă, uși interioare, instalații sanitare.
   2) Grafic de execuție (zile, pe etape, cu echipa ta) — ce clientul întreabă primul: „cât durează?”.
   3) Plăți pe etape (avans / intermediar / final), incluse și în devizul PDF. */
Object.assign(RW, {
 tenc: {n: WL('Tencuială pereți', 'Wall plaster'), ic: '🧱'},
 sapa: {n: WL('Șapă autonivelantă', 'Self-levelling screed'), ic: '▬'},
 usi: {n: WL('Uși interioare', 'Interior doors'), ic: '🚪'},
 sanit: {n: WL('Instalații sanitare', 'Plumbing points'), ic: '🚰'}
});
const RP_NEW = {tencM: 28, lTenc: 35, sapaM: 42, lSapa: 25, usa: 750, lUsa: 250, sanitM: 120, lSanit: 350};
Object.assign(RP_DEF, RP_NEW);
Object.assign(RP_N, {tencM: [WL('Tencuială mecanizată, sac 40 kg', 'Machine plaster, 40 kg bag'), WL('sac', 'bag')], lTenc: [WL('Manoperă tencuială', 'Labour: plastering'), 'm²'],
 sapaM: [WL('Șapă autonivelantă, sac 25 kg', 'Self-levelling screed, 25 kg bag'), WL('sac', 'bag')], lSapa: [WL('Manoperă șapă', 'Labour: screed'), 'm²'],
 usa: [WL('Ușă interioară cu toc și feronerie', 'Interior door with frame and hardware'), WL('buc', 'pcs')], lUsa: [WL('Manoperă montaj ușă', 'Labour: door fitting'), WL('buc', 'pcs')],
 sanitM: [WL('Țevi, fitinguri, robineți (per punct)', 'Pipes, fittings, valves (per point)'), WL('punct', 'point')], lSanit: [WL('Manoperă instalații sanitare', 'Labour: plumbing'), WL('punct', 'point')]});

{ const _rLoad = rLoad;
  rLoad = function () { _rLoad(); for (const k in RP_NEW) if (RS.p[k] == null) RS.p[k] = r2(RP_NEW[k] * DEF_F());
   RS.team = RS.team || 2; RS.pay = RS.pay || [30, 40, 30]; }; }

{ const _rCalc = rCalc;
  rCalc = function (R) {
   const rows = _rCalc(R), G = rGeo(R), p = RS.p, w = R.w || {}, g = R.name;
   const add = (k, q, note) => { if (q > 0) rows.push({g, n: RP_N[k][0], q: Math.round(q * 100) / 100, u: RP_N[k][1], pu: p[k] != null ? p[k] : RP_NEW[k], pk: k, note}); };
   if (w.tenc) { const a = G.net; add('tencM', Math.ceil(a * 15 / 40), WL(`${fmtN(a, 1)} m² × 1,5 cm, ~10 kg/m²/cm`, `${fmtN(a, 1)} m² × 1.5 cm`)); add('lTenc', a); }
   if (w.sapa) { const mm = R.sapaMm || 5; add('sapaM', Math.ceil(G.A * 1.6 * mm / 25), WL(`${fmtN(G.A, 1)} m² × ${mm} mm, ~1,6 kg/m²/mm`, `${fmtN(G.A, 1)} m² × ${mm} mm`)); add('lSapa', G.A); }
   if (w.usi) { const n = R.usiN == null ? 1 : R.usiN; add('usa', n); add('lUsa', n); }
   if (w.sanit) { const n = R.sanitN == null ? (R.wet ? 4 : 2) : R.sanitN; add('sanitM', n, WL('apă rece + caldă + scurgere', 'cold + hot + drain')); add('lSanit', n); }
   return rows;
  }; }

{ const _rEditor = rEditor;
  rEditor = function (R) {
   const h = _rEditor(R), w = R.w || {};
   const f = [w.sapa ? stNum('sapaMm', WL('Grosime șapă (mm)', 'Screed thickness (mm)'), R.sapaMm || 5) : '', w.usi ? stNum('usiN', WL('Număr uși', 'Number of doors'), R.usiN == null ? 1 : R.usiN) : '',
    w.sanit ? stNum('sanitN', WL('Puncte sanitare', 'Plumbing points'), R.sanitN == null ? (R.wet ? 4 : 2) : R.sanitN) : ''].join('');
   return f ? h.replace(/(<div class="ckbtns"><button class="ckb" id="rDup">)/, `<div class="stgrid" style="grid-template-columns:repeat(auto-fill,minmax(150px,1fr))">${f}</div>$1`) : h;
  }; }

/* ---------- grafic de execuție ---------- */
const RPHASE = [
 [WL('Demolare și curățenie', 'Strip-out'), {lDemol: 30}, 0],
 [WL('Instalații (electrice, sanitare)', 'Services (electric, plumbing)'), {lElec: 10, lSanit: 4}, 0],
 [WL('Gips-carton', 'Drywall'), {lGkw: 12, lGkc: 10}, 0],
 [WL('Tencuieli și șapă', 'Plaster and screed'), {lTenc: 15, lSapa: 60}, 3],
 [WL('Glet și șlefuire', 'Skim coat'), {lGlet: 20}, 1],
 [WL('Placări (gresie, faianță)', 'Tiling'), {lGres: 12, lFaian: 10}, 0],
 [WL('Zugrăveli', 'Painting'), {lPaint: 60}, 1],
 [WL('Parchet, uși, finisaje', 'Flooring, doors, finishing'), {lLam: 25, lUsa: 3}, 0]];
function rSchedule() {
 const q = {}; rAllRows().forEach(r => { if (r.pk) q[r.pk] = (q[r.pk] || 0) + r.q; });
 const team = Math.max(1, RS.team || 2); let day = 0; const out = [];
 for (const [n, prod, dry] of RPHASE) { let work = 0; for (const k in prod) work += (q[k] || 0) / prod[k]; if (work <= 0) continue;
  const d = Math.max(1, Math.ceil(work / team)); out.push({n, s: day, d, dry}); day += d + dry; }
 return {ph: out, total: day};
}
function rWorkDate(start, n) { const d = new Date(start); let k = 0; while (k < n) { d.setDate(d.getDate() + 1); if (d.getDay() !== 0 && d.getDay() !== 6) k++; } return d; }
function rSchedHtml() {
 const S = rSchedule(); if (!S.ph.length) return '';
 const st = RS.start || new Date().toISOString().slice(0, 10), end = rWorkDate(st, S.total), T = Math.max(1, S.total);
 const tot = (rSplit(rAllRows()).mat + rSplit(rAllRows()).lab) * (1 + RS.markup / 100), pay = RS.pay || [30, 40, 30];
 return `<div class="sth" style="margin-top:6px">📅 ${WL('Grafic de execuție', 'Work schedule')}</div>
 <div class="stgrid" id="rSch" style="grid-template-columns:repeat(auto-fill,minmax(150px,1fr))">${stNum('team', WL('Oameni în echipă', 'Crew size'), RS.team || 2)}<label class="pf"><span>${WL('Început', 'Start')}</span><input class="inp" type="date" id="rStart" value="${st}"></label></div>
 <div class="rgantt">${S.ph.map(p => `<div class="rgr"><span>${esc(p.n)}</span><div><i style="left:${p.s / T * 100}%;width:${p.d / T * 100}%">${p.d} ${WL(p.d === 1 ? 'zi' : 'zile', p.d === 1 ? 'day' : 'days')}</i>${p.dry ? `<i class="dry" style="left:${(p.s + p.d) / T * 100}%;width:${p.dry / T * 100}%" title="${WL('uscare', 'drying')}"></i>` : ''}</div></div>`).join('')}</div>
 <div class="stkpi"><div><b>${S.total} ${WL('zile lucrătoare', 'working days')}</b><small>${WL('cu echipa de', 'with a crew of')} ${RS.team || 2}</small></div><div><b>${end.toLocaleDateString(WL('ro-RO', 'en-GB'))}</b><small>${WL('termen estimat de finalizare', 'estimated completion')}</small></div></div>
 <div class="sth">💳 ${WL('Plăți pe etape', 'Stage payments')}</div>
 <div class="stgrid" id="rPay" style="grid-template-columns:repeat(3,1fr)">${stNum('p0', WL('Avans (%)', 'Deposit (%)'), pay[0])}${stNum('p1', WL('La jumătate (%)', 'Midway (%)'), pay[1])}${stNum('p2', WL('La final (%)', 'On completion (%)'), pay[2])}</div>
 <div class="stkpi" style="grid-template-columns:repeat(3,1fr)">${pay.map((v, i) => `<div><b>${money(tot * v / 100)}</b><small>${[WL('avans, la semnare', 'deposit, at signing'), WL('după etapa de instalații / tencuieli', 'after services / plaster'), WL('la predare', 'at handover')][i]}</small></div>`).join('')}</div>
 ${pay[0] + pay[1] + pay[2] !== 100 ? `<div class="stwarn">${WL('Procentele nu adună 100%', 'Percentages do not add up to 100%')}</div>` : ''}`;
}
{ const _rRender = rRender;
  rRender = function (ov) {
   const r = _rRender(ov);
   try {
    if (RS.tab === 'all') { const main = ov.querySelector('.stmain'); if (main) { const d = document.createElement('div'); d.innerHTML = rSchedHtml(); main.insertBefore(d, main.firstChild);
     stBindFields($('#rSch'), RS, () => { RS.team = stClamp(Math.round(RS.team), 1, 20); rSave(); rRender(ov); }, ['team']);
     const s = $('#rStart'); if (s) s.onchange = () => { RS.start = s.value; rSave(); rRender(ov); };
     $$('#rPay [data-f]').forEach((e, i) => e.onchange = () => { RS.pay[i] = stClamp(Math.round(+e.value || 0), 0, 100); rSave(); rRender(ov); }); } }
   } catch (e) {}
   return r;
  }; }

/* PDF: graficul și plățile intră în deviz */
function rSchedCanvas() {
 const S = rSchedule(), c = document.createElement('canvas'); c.width = 2070; c.height = 140 + S.ph.length * 90; const x = c.getContext('2d');
 x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.font = '600 34px Inter,Arial'; x.fillStyle = '#222'; const T = Math.max(1, S.total), L = 700, W = c.width - L - 60;
 S.ph.forEach((p, i) => { const y = 70 + i * 90; x.fillStyle = '#333'; x.fillText(p.n, 40, y + 38); x.fillStyle = '#eee'; x.fillRect(L, y + 8, W, 50);
  x.fillStyle = '#c9a55a'; x.fillRect(L + p.s / T * W, y + 8, p.d / T * W, 50); if (p.dry) { x.fillStyle = '#e8dcc0'; x.fillRect(L + (p.s + p.d) / T * W, y + 8, p.dry / T * W, 50); }
  x.fillStyle = '#222'; x.fillText(`${p.d} ${WL('zile', 'days')}`, L + p.s / T * W + 10, y + 45); });
 return c;
}
{ const _rPDF = rPDF;
  rPDF = async function () {
   const S = rSchedule(), keep = stPDF, pay = RS.pay || [30, 40, 30];
   stPDF = function (name, title, sub, imgs, rows, notes) {
    const ims = (imgs || []).slice(); if (S.ph.length) ims.push({c: rSchedCanvas(), t: WL(`Grafic de execuție — ${S.total} zile lucrătoare, echipă de ${RS.team || 2}`, `Schedule — ${S.total} working days, crew of ${RS.team || 2}`)});
    const nt = (notes || []).slice(); nt.unshift(WL(`Plăți: ${pay[0]}% avans la semnare, ${pay[1]}% după etapa de instalații / tencuieli, ${pay[2]}% la predare.`, `Payments: ${pay[0]}% deposit, ${pay[1]}% midway, ${pay[2]}% at handover.`));
    return keep(name, title, sub, ims, rows, nt);
   };
   try { return await _rPDF(); } finally { stPDF = keep; }
  }; }
{ const st = document.createElement('style'); st.textContent = `
.rgantt{display:flex;flex-direction:column;gap:5px;margin:6px 0 8px}
.rgr{display:grid;grid-template-columns:minmax(120px,38%) 1fr;gap:8px;align-items:center;font:500 12px Inter,Arial;color:var(--txt)}
.rgr>div{position:relative;height:22px;background:#1c1a16;border-radius:6px;overflow:hidden}
.rgr i{position:absolute;top:0;bottom:0;background:linear-gradient(90deg,#c9a55a,#e0bd72);color:#14110b;font:700 10px/22px Inter,Arial;font-style:normal;padding-left:6px;white-space:nowrap;border-radius:6px}
.rgr i.dry{background:repeating-linear-gradient(45deg,#3a3226 0 6px,#2a241b 6px 12px);border-radius:0}`; document.head.appendChild(st); }
