/* ============ Comenzi atelier: tablă + calendar de montaje + plăci de tăiat ============
   Fiecare comandă păstrează o copie a proiectului, ca să-l poți redeschide oricând. */
const OST = [
 {k: 'of', n: WL('Ofertă trimisă', 'Quote sent'), c: '#8a8a8a'},
 {k: 'ap', n: WL('Aprobată / avans', 'Approved / deposit'), c: '#c9a55a'},
 {k: 'pr', n: WL('În producție', 'In production'), c: '#d9822b'},
 {k: 'mo', n: WL('Montaj', 'Installation'), c: '#4a8fd9'},
 {k: 'gt', n: WL('Finalizată', 'Done'), c: '#3f9a5f'}];
function oGet() { try { const a = JSON.parse(LS.get('atelia.orders') || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; } }
function oSet(a) { try { LS.set('atelia.orders', JSON.stringify(a)); } catch (e) { toast(WL('Spațiu plin — șterge comenzile finalizate vechi', 'Storage full — delete old finished orders')); } }
const oDay = (s) => { if (!s) return null; const d = new Date(s + 'T12:00:00'); return isNaN(d) ? null : d; };
const oToday = () => { const d = new Date(); d.setHours(12, 0, 0, 0); return d; };
const oFmt = (s) => { const d = oDay(s); return d ? d.toLocaleDateString(LANG === 'en' ? 'en-GB' : 'ro-RO', {weekday: 'short', day: 'numeric', month: 'short'}) : '—'; };
function oLate(o) { const d = oDay(o.due); return d && o.st !== 'gt' && d < oToday(); }
function oSnapshot() {
 const P = production(), V = vatInfo(P.total), sh = P.nest ? P.nest.groups.filter(g => g.kind !== 'blat').map(g => ({n: (g.dec && (g.dec.n || g.dec.id)) + ' ' + g.th + 'mm', k: g.kind, s: g.sheets.length})) : [];
 return {name: S.name, val: V.gross, pcs: P.pieces, sheets: sh, d: ser()};
}
function oAddCurrent() {
 const a = oGet(), snap = oSnapshot(), ex = a.find(o => o.pid && o.pid === S.pid);
 if (ex) { Object.assign(ex, snap, {upd: Date.now()}); oSet(a); toast(WL('Comanda a fost actualizată cu proiectul curent', 'Order updated with the current project')); return ex.id; }
 let cli = ''; try { cli = JSON.parse(LS.get('atelia.ct') || '{}').cli || ''; } catch (e) {}
 const d = new Date(); d.setDate(d.getDate() + 30);
 const o = Object.assign({id: nid(), pid: S.pid, cli, tel: '', st: 'of', due: d.toISOString().slice(0, 10), adv: false, note: '', t: Date.now()}, snap);
 a.unshift(o); oSet(a); toast(WL('Comandă adăugată', 'Order added')); return o.id;
}
function oCard(o) {
 const i = OST.findIndex(s => s.k === o.st), late = oLate(o), sh = (o.sheets || []).reduce((s, g) => s + g.s, 0);
 return `<div class="ocard${late ? ' late' : ''}" data-o="${o.id}"><div class="oc1"><b>${esc(o.cli || WL('Client fără nume', 'Unnamed client'))}</b><span class="ov">${money(o.val || 0)}</span></div>
  <div class="oc2">${esc(o.name || '')}</div><div class="oc3">📅 ${oFmt(o.due)}${late ? ` <i>${WL('întârziată', 'late')}</i>` : ''}${o.adv ? ' · 💰 ' + WL('avans', 'deposit') : ''}${sh ? ` · 🪵 ${sh} ${WL('plăci', 'sheets')}` : ''}</div>
  ${o.by && typeof tmOn === 'function' && tmOn() ? `<div class="oc3" style="color:#777">✎ ${esc(o.by)}</div>` : ''}${o.note ? `<div class="oc4">${esc(o.note)}</div>` : ''}
  <div class="oc5"><button data-mv="-1"${i <= 0 ? ' disabled' : ''}>←</button><button data-ed>✏️</button><button data-op title="${WL('Deschide proiectul', 'Open project')}">📂</button><button data-mv="1"${i >= OST.length - 1 ? ' disabled' : ''}>→</button></div></div>`;
}
function oWeeks(a) {
 const t = oToday(), mon = new Date(t); mon.setDate(t.getDate() - ((t.getDay() + 6) % 7)); const out = [];
 for (let w = 0; w < 6; w++) { const s = new Date(mon); s.setDate(mon.getDate() + w * 7); const e = new Date(s); e.setDate(s.getDate() + 7);
  out.push({s, list: a.filter(o => { const d = oDay(o.due); return d && o.st !== 'gt' && d >= s && d < e; }).sort((x, y) => x.due.localeCompare(y.due))}); }
 return out;
}
function openOrders(tab) {
 tab = tab || LS.get('atelia.orders.tab') || 'board'; LS.set('atelia.orders.tab', tab);
 const a = oGet(), act = a.filter(o => o.st !== 'gt'), late = act.filter(oLate);
 const inProd = a.filter(o => o.st === 'pr'), cut = {}; inProd.forEach(o => (o.sheets || []).forEach(g => { cut[g.n] = (cut[g.n] || 0) + g.s; }));
 const cutN = Object.values(cut).reduce((s, v) => s + v, 0), money0 = act.reduce((s, o) => s + (o.val || 0), 0);
 let body = '';
 if (!a.length) body = `<div class="note" style="margin-top:10px">${WL('Nicio comandă încă. Apasă „Adaugă proiectul curent” — comanda păstrează proiectul, prețul și plăcile de tăiat.', 'No orders yet. Tap “Add current project” — the order keeps the project, price and sheets to cut.')}</div>`;
 else if (tab === 'board') body = `<div class="oboard">${OST.map(s => { const L = a.filter(o => o.st === s.k); return `<div class="ocol"><div class="och" style="border-color:${s.c}">${s.n}<small>${L.length}</small></div>${L.map(oCard).join('') || '<div class="oempty">—</div>'}</div>`; }).join('')}</div>`;
 else if (tab === 'cal') body = `<div class="ocal">${oWeeks(a).map((w, i) => { const e = new Date(w.s); e.setDate(e.getDate() + 6); return `<div class="owk"><div class="owh">${i === 0 ? WL('Săptămâna asta', 'This week') : i === 1 ? WL('Săptămâna viitoare', 'Next week') : w.s.toLocaleDateString(LANG === 'en' ? 'en-GB' : 'ro-RO', {day: 'numeric', month: 'short'}) + ' – ' + e.toLocaleDateString(LANG === 'en' ? 'en-GB' : 'ro-RO', {day: 'numeric', month: 'short'})}<small>${w.list.length}</small></div>${w.list.map(o => `<div class="orow" data-o="${o.id}"><span class="odot" style="background:${(OST.find(s => s.k === o.st) || OST[0]).c}"></span><b>${oFmt(o.due)}</b><span>${esc(o.cli || '—')} · ${esc(o.name || '')}</span><span class="ov">${money(o.val || 0)}</span></div>`).join('') || `<div class="oempty">${WL('liber', 'free')}</div>`}</div>`; }).join('')}
   ${late.length ? `<div class="owk late"><div class="owh">⚠️ ${WL('Întârziate', 'Late')}<small>${late.length}</small></div>${late.map(o => `<div class="orow" data-o="${o.id}"><b>${oFmt(o.due)}</b><span>${esc(o.cli || '—')} · ${esc(o.name || '')}</span></div>`).join('')}</div>` : ''}</div>`;
 else body = `<div class="ocut">${cutN ? `<p class="lab">${WL('Plăci de tăiat pentru toate comenzile din producție', 'Sheets to cut for all orders in production')}</p>${Object.entries(cut).sort((x, y) => y[1] - x[1]).map(([n, v]) => `<div class="orow"><span>🪵 ${esc(n)}</span><b>${v} ${WL('plăci', 'sheets')}</b></div>`).join('')}<div class="orow tot"><span>${WL('Total', 'Total')}</span><b>${cutN} ${WL('plăci', 'sheets')}</b></div>` : `<div class="note">${WL('Nicio comandă în producție. Mută o comandă în coloana „În producție” ca să vezi plăcile de comandat.', 'No orders in production. Move an order to “In production” to see the sheets to order.')}</div>`}</div>`;
 openModal(`${mhead(WL('📋 Comenzi atelier', '📋 Workshop orders'), WL('Toate lucrările într-un loc: stadiu, termene de montaj, plăci de tăiat', 'All jobs in one place: stage, install dates, sheets to cut'))}
  <div class="ostats"><div><b>${act.length}</b><small>${WL('active', 'active')}</small></div><div><b>${money(money0)}</b><small>${WL('valoare în lucru', 'value in progress')}</small></div><div class="${late.length ? 'bad' : ''}"><b>${late.length}</b><small>${WL('întârziate', 'late')}</small></div><div><b>${cutN}</b><small>${WL('plăci de tăiat', 'sheets to cut')}</small></div></div>
  <div class="otabs">${[['board', WL('Tablă', 'Board')], ['cal', WL('Calendar montaje', 'Install calendar')], ['cut', WL('De tăiat', 'To cut')]].map(([k, n]) => `<button data-tab="${k}" class="${tab === k ? 'on' : ''}">${n}</button>`).join('')}</div>
  ${body}
  <div class="ckbtns" style="margin-top:12px"><button class="btn gold" id="oAdd">${WL('+ Adaugă proiectul curent', '+ Add current project')}</button>${a.length ? `<button class="ckb" id="oCsv">${WL('Export CSV', 'Export CSV')}</button><button class="ckb" id="oClean">${WL('Șterge finalizatele', 'Clear finished')}</button>` : ''}</div>
  <p style="color:var(--mut);font:400 11px/1.45 Inter,Arial;margin-top:8px">${WL('Comenzile se păstrează pe acest dispozitiv.', 'Orders are kept on this device.')}</p>`, true);
 $$('#modal [data-tab]').forEach(b => b.onclick = () => openOrders(b.dataset.tab));
 $('#oAdd').onclick = () => { const id = oAddCurrent(); oEdit(id); };
 $('#oCsv') && ($('#oCsv').onclick = () => { const q = v => `"${String(v == null ? '' : v).replace(/"/g, '""')}"`;
  const csv = [['Client', 'Telefon', 'Proiect', 'Stadiu', 'Termen', 'Avans', 'Valoare', 'Plăci', 'Note'].join(';')].concat(a.map(o => [o.cli, o.tel, o.name, (OST.find(s => s.k === o.st) || {}).n, o.due, o.adv ? 'da' : 'nu', Math.round(o.val || 0), (o.sheets || []).reduce((s, g) => s + g.s, 0), o.note].map(q).join(';'))).join('\n');
  saveFile('Atelia_comenzi.csv', new Blob(['﻿' + csv], {type: 'text/csv'})); });
 $('#oClean') && ($('#oClean').onclick = () => { const n = a.filter(o => o.st === 'gt').length; if (!n) { toast(WL('Nicio comandă finalizată', 'No finished orders')); return; }
  const b = $('#oClean'); if (b.dataset.sure) { oSet(a.filter(o => o.st !== 'gt')); openOrders(); toast(n + ' ' + WL('comenzi șterse', 'orders deleted')); } else { b.dataset.sure = 1; b.textContent = WL(`Sigur? Șterg ${n}`, `Sure? Delete ${n}`); } });
 $$('#modal [data-o]').forEach(c => { const id = c.dataset.o;
  c.querySelectorAll('[data-mv]').forEach(b => b.onclick = (e) => { e.stopPropagation(); const A = oGet(), o = A.find(x => x.id === id); if (!o) return; const i = OST.findIndex(s => s.k === o.st) + +b.dataset.mv; if (i < 0 || i >= OST.length) return; o.st = OST[i].k; if (o.st === 'ap') o.adv = true; oSet(A); openOrders(); });
  const ed = c.querySelector('[data-ed]'); ed && (ed.onclick = (e) => { e.stopPropagation(); oEdit(id); });
  const op = c.querySelector('[data-op]'); op && (op.onclick = (e) => { e.stopPropagation(); oOpen(id); });
  if (c.classList.contains('orow')) c.onclick = () => oEdit(id); });
}
function oOpen(id) {
 const o = oGet().find(x => x.id === id); if (!o || !o.d) { toast(WL('Comanda nu are proiect salvat', 'No saved project in this order')); return; }
 try { undoS.push(ser()); load(o.d); setCam('3d'); closeModal(true); toast(WL('Proiect deschis: ', 'Project opened: ') + S.name); } catch (e) { toast(WL('Nu am putut deschide proiectul', 'Could not open the project')); }
}
function oEdit(id) {
 const A = oGet(), o = A.find(x => x.id === id); if (!o) return openOrders();
 openModal(`${mhead(WL('Comandă', 'Order'), esc(o.name || ''))}
  <div class="ctgrid"><label class="pf"><span>${WL('Client', 'Client')}</span><input class="inp" id="oeC" value="${esc(o.cli || '')}"></label><label class="pf"><span>${WL('Telefon', 'Phone')}</span><input class="inp" id="oeT" value="${esc(o.tel || '')}" inputmode="tel"></label>
  <label class="pf"><span>${WL('Stadiu', 'Stage')}</span><select class="inp" id="oeS" style="background:#151515;color:inherit">${OST.map(s => `<option value="${s.k}"${s.k === o.st ? ' selected' : ''}>${s.n}</option>`).join('')}</select></label>
  <label class="pf"><span>${WL('Termen montaj', 'Install date')}</span><input class="inp" id="oeD" type="date" value="${esc(o.due || '')}"></label>
  <label class="pf"><span>${WL('Valoare (lei)', 'Value')}</span><input class="inp" id="oeV" type="number" value="${Math.round(o.val || 0)}"></label>
  <label class="pf" style="justify-content:flex-end"><span>&nbsp;</span><label class="ckrow"><input type="checkbox" id="oeA"${o.adv ? ' checked' : ''}> ${WL('Avans încasat', 'Deposit received')}</label></label></div>
  <label class="pf" style="margin-top:8px"><span>${WL('Note (adresă, etaj, ce mai lipsește…)', 'Notes (address, floor, what is missing…)')}</span><textarea class="inp" id="oeN" rows="3">${esc(o.note || '')}</textarea></label>
  <div class="ckbtns" style="margin-top:12px"><button class="btn gold" id="oeOk">${WL('Salvează', 'Save')}</button><button class="ckb" id="oeOpen">📂 ${WL('Deschide proiectul', 'Open project')}</button>${o.tel ? `<a class="ckb" style="text-align:center;text-decoration:none" href="tel:${esc(o.tel.replace(/[^\d+]/g, ''))}">📞 ${WL('Sună', 'Call')}</a>` : ''}<button class="ckb" id="oeDel">${WL('Șterge', 'Delete')}</button></div>`, true);
 $('#oeOk').onclick = () => { const B = oGet(), x = B.find(y => y.id === id); if (!x) return; const cl = v => v.replace(/[<>]/g, '').trim();
  Object.assign(x, {cli: cl($('#oeC').value).slice(0, 80), tel: cl($('#oeT').value).slice(0, 30), st: $('#oeS').value, due: $('#oeD').value, val: Math.max(0, +$('#oeV').value || 0), adv: $('#oeA').checked, note: cl($('#oeN').value).slice(0, 400), upd: Date.now()}); oSet(B); openOrders(); };
 $('#oeOpen').onclick = () => oOpen(id);
 $('#oeDel').onclick = () => { const b = $('#oeDel'); if (b.dataset.sure) { oSet(oGet().filter(y => y.id !== id)); openOrders(); } else { b.dataset.sure = 1; b.textContent = WL('Sigur? Apasă iar', 'Sure? Tap again'); } };
}
EXPORTS.push({id: 'orders', ic: '📋', n: WL('Comenzi atelier (tablă + calendar)', 'Workshop orders (board + calendar)'), d: WL('Toate comenzile pe stadii, termene de montaj pe săptămâni și plăcile de tăiat pentru ce e în producție.', 'All orders by stage, install dates by week and sheets to cut for jobs in production.'), roles: ['mobila', 'designer', 'constructor', 'arhitect'], fn: () => openOrders()});
{ const _od = openDomains; openDomains = function () { _od.apply(this, arguments);
  try { const card = $('#modal .card'); if (card && !$('#oOpenD')) { const b = document.createElement('button'); b.className = 'btn'; b.id = 'oOpenD'; b.style.cssText = 'width:100%;margin-top:8px';
   const n = oGet().filter(oLate).length; b.textContent = WL('📋 Comenzi atelier', '📋 Workshop orders') + (n ? ` · ⚠️ ${n} ${WL('întârziate', 'late')}` : ''); b.onclick = () => openOrders(); card.appendChild(b); } } catch (e) {} }; }
{ const st = document.createElement('style'); st.textContent = `
.ostats{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin:4px 0 10px}.ostats div{background:#151515;border:1px solid var(--line);border-radius:12px;padding:8px 10px;display:flex;flex-direction:column}
.ostats b{font:800 17px Inter,Arial;color:var(--gold)}.ostats small{color:var(--mut);font:400 11px Inter,Arial}.ostats .bad{border-color:#a94442}.ostats .bad b{color:#e06c66}
.otabs{display:flex;gap:6px;margin-bottom:10px}.otabs button{flex:1;background:#151515;border:1px solid var(--line);color:inherit;border-radius:10px;padding:9px;font:600 13px Inter,Arial;cursor:pointer}.otabs button.on{border-color:#c9a55a;color:var(--gold);background:#1c1810}
.oboard{display:grid;grid-template-columns:repeat(5,minmax(180px,1fr));gap:8px;overflow-x:auto;padding-bottom:4px}
.ocol{background:#111;border-radius:12px;padding:8px;display:flex;flex-direction:column;gap:6px;min-height:120px}
.och{font:700 12px Inter,Arial;border-left:3px solid;padding-left:8px;display:flex;justify-content:space-between}.och small{color:var(--mut)}
.ocard{background:#1a1a1a;border:1px solid var(--line);border-radius:10px;padding:8px;display:flex;flex-direction:column;gap:3px}.ocard.late{border-color:#a94442}
.oc1{display:flex;justify-content:space-between;gap:6px;font:600 13px Inter,Arial}.ov{color:var(--gold);font:700 12px Inter,Arial;white-space:nowrap}
.oc2{color:var(--mut);font:400 12px Inter,Arial}.oc3{font:400 11px Inter,Arial;color:#bbb}.oc3 i{color:#e06c66;font-style:normal;font-weight:700}.oc4{font:400 11px/1.35 Inter,Arial;color:#999;border-top:1px solid #222;padding-top:4px}
.oc5{display:flex;gap:4px;margin-top:4px}.oc5 button{flex:1;background:#111;border:1px solid var(--line);color:inherit;border-radius:8px;padding:5px;cursor:pointer}.oc5 button:disabled{opacity:.3}
.oempty{color:#555;font:400 12px Inter,Arial;text-align:center;padding:8px}
.ocal{display:flex;flex-direction:column;gap:8px}.owk{background:#111;border-radius:12px;padding:8px 10px}.owk.late{border:1px solid #a94442}
.owh{font:700 13px Inter,Arial;display:flex;justify-content:space-between;margin-bottom:4px}.owh small{color:var(--mut)}
.orow{display:flex;align-items:center;gap:8px;padding:6px 4px;border-top:1px solid #1f1f1f;font:400 12px Inter,Arial;cursor:pointer}.orow span:nth-of-type(2),.ocut .orow span{flex:1}.orow.tot{font-weight:700;border-top:1px solid #c9a55a55}
.odot{width:8px;height:8px;border-radius:50%;flex:none}.ocut{display:flex;flex-direction:column}
@media(max-width:620px){.ostats{grid-template-columns:1fr 1fr}.oboard{grid-template-columns:repeat(5,82vw);scroll-snap-type:x mandatory}.ocol{scroll-snap-align:start}}`; document.head.appendChild(st); }
