/* ============ Bugetul întregului proiect ============
   Unic în Atelia: aduni într-un singur buget tot ce ai proiectat în fiecare studio
   (mobilă, interior, renovări, ferestre, exterior, metal + construcția din planul de arhitectură).
   Clientul vede pe o pagină cât îl costă toată casa. */
function bAll() {
 const keep = {IS, RS, WS, ES, MS, AS};
 try { return bAll0(); } finally { if (keep.IS) IS = keep.IS; if (keep.RS) RS = keep.RS; if (keep.WS) WS = keep.WS; if (keep.ES) ES = keep.ES; if (keep.MS) MS = keep.MS; if (keep.AS) AS = keep.AS; }
}
function bAll0() {
 const L = (k) => LS.get(k) != null, out = [];
 const safe = (id, n, ic, has, fn) => { try { const r = fn(); if (r) out.push(Object.assign({id, n, ic, has}, r)); } catch (e) {} };
 safe('mob', WL('Mobilă la comandă', 'Custom furniture'), '🪚', true, () => { const P = production(); return {name: S.name, net: P.total}; });
 safe('int', WL('Design interior', 'Interior design'), '🛋️', L('atelia.int'), () => { iLoad(); return {name: IS.name, net: stRowsTotal(iRows())}; });
 safe('ren', WL('Renovări', 'Renovation'), '🧱', L('atelia.ren'), () => { rLoad(); const sp = rSplit(rAllRows()); return {name: RS.name, net: (sp.mat + sp.lab) * (1 + RS.markup / 100)}; });
 safe('win', WL('Ferestre & uși', 'Windows & doors'), '🪟', L('atelia.win'), () => { winLoad(); if (!WS || !WS.items) return null; return {name: WS.name, net: WS.items.reduce((a, i) => a + winPrice(i).total, 0)}; });
 safe('ext', WL('Amenajări exterioare', 'Outdoor'), '🌿', L('atelia.ext'), () => { eLoad(); return {name: ES.name, net: stRowsTotal(eAll()) * (1 + ES.markup / 100)}; });
 safe('met', WL('Confecții metalice', 'Metalwork'), '⚙️', L('atelia.met'), () => { mLoad(); return {name: MS.name, net: stRowsTotal(mAll()) * (1 + MS.markup / 100)}; });
 safe('arh', WL('Construcție (din planul de arhitectură)', 'Construction (from the floor plan)'), '📐', false, () => { aLoad(); const c = Object.assign({}, typeof ACOST_DEF !== 'undefined' ? ACOST_DEF : {rosu: 1900, gri: 3000, cheie: 4000}, AS.cost || {}), b = aStats().built;
  return {name: AS.name, net: b * c[LS.get('atelia.bud.lvl') || 'cheie'], built: b}; });
 return out;
}
function openBudget() {
 const items = bAll(); let sel; try { sel = JSON.parse(LS.get('atelia.bud') || 'null'); } catch (e) { sel = null; }
 if (!sel) sel = Object.fromEntries(items.map(i => [i.id, i.id !== 'arh' && i.net > 0]));
 const lvl = LS.get('atelia.bud.lvl') || 'cheie';
 const draw = () => {
  const on = items.filter(i => sel[i.id]), net = on.reduce((a, i) => a + i.net, 0), V = vatInfo(net);
  $('#bList').innerHTML = items.map(i => `<label class="bud${sel[i.id] ? ' on' : ''}"><input type="checkbox" data-b="${i.id}"${sel[i.id] ? ' checked' : ''}><span class="bic">${i.ic}</span><span class="bn">${esc(i.n)}<small>${esc(i.name || '')}${i.id === 'arh' ? ` · ${fmtN(i.built, 1)} m² ${WL('construiți', 'built')}` : ''}</small></span><b>${money(i.net)}</b></label>`).join('');
  $('#bTot').innerHTML = `<div><b>${money(net)}</b><small>${WL('fără TVA', 'excl. VAT')}</small></div><div><b>${money(V.gross)}</b><small>${V.payer ? WL('cu TVA', 'incl. VAT') : WL('total (neplătitor TVA)', 'total (no VAT)')}</small></div>`;
  $('#bBar').innerHTML = on.filter(i => i.net > 0).map((i, k) => `<i style="width:${i.net / Math.max(1, net) * 100}%;background:${['#c9a55a', '#8fa39a', '#b9846a', '#6f86a6', '#7d8b5a', '#a07cb0', '#d9c7a8'][k % 7]}" title="${esc(i.n)}">${i.net / net > .08 ? i.ic : ''}</i>`).join('');
  $$('#bList [data-b]').forEach(c => c.onchange = () => { sel[c.dataset.b] = c.checked; LS.set('atelia.bud', JSON.stringify(sel)); draw(); });
 };
 openModal(`${mhead(WL('💰 Bugetul întregului proiect', '💰 Whole-project budget'), WL('Tot ce ai proiectat în fiecare studio, adunat pentru client', 'Everything you designed in every studio, added up for the client'))}
  <div class="bbar" id="bBar"></div><div id="bList" class="blist"></div>
  <label class="pf" style="margin-top:8px"><span>${WL('Construcția se calculează', 'Construction level')}</span><select class="inp" id="bLvl" style="background:#151515;color:var(--txt);border:1px solid var(--line);border-radius:10px;padding:9px 10px;width:100%"><option value="rosu"${lvl === 'rosu' ? ' selected' : ''}>${WL('la roșu', 'shell')}</option><option value="gri"${lvl === 'gri' ? ' selected' : ''}>${WL('la gri', 'grey')}</option><option value="cheie"${lvl === 'cheie' ? ' selected' : ''}>${WL('la cheie', 'turnkey')}</option></select></label>
  <div class="stkpi" id="bTot" style="margin-top:10px"></div>
  <div class="ckbtns" style="margin-top:10px"><button class="btn gold" id="bPDF">${WL('Buget PDF pentru client', 'Budget PDF for the client')}</button></div>
  <p class="rnote" style="color:var(--mut);font:400 11px/1.45 Inter,Arial;margin-top:10px">${WL('Bifează doar studiourile în care ai lucrat pentru acest client. Fiecare sumă vine din proiectul deschis în studioul respectiv.', 'Tick only the studios you used for this client. Each amount comes from the project open in that studio.')}</p>`, true);
 draw();
 $('#bLvl').onchange = e => { LS.set('atelia.bud.lvl', e.target.value); openBudget(); };
 $('#bPDF').onclick = () => {
  const on = items.filter(i => sel[i.id] && i.net > 0); if (!on.length) return toast(WL('Bifează cel puțin un studio', 'Tick at least one studio'));
  stPDF(WL('buget_total', 'total_budget'), WL('Buget estimativ — proiect complet', 'Estimated budget — complete project'), on.map(i => i.n).join(' · '), [],
   on.map(i => ({g: WL('Buget pe capitole', 'Budget by chapter'), n: `${i.n}${i.name ? ' — ' + i.name : ''}`, q: 1, u: WL('capitol', 'chapter'), pu: i.net})),
   [WL('Estimare pe capitole, din proiectele realizate în Atelia Build. Fiecare capitol are ofertă detaliată separată.', 'Estimate by chapter from the projects made in Atelia Build. Each chapter has its own detailed quote.'),
    WL('Construcția (dacă e inclusă) e calculată pe m² construit, cu prețurile setate în planul de arhitectură.', 'Construction (if included) is computed per built m² with the rates set in the floor plan.')]).catch(e => toast(e.message));
 };
}
/* acces: card în „Domenii” + buton în bara fiecărui studio */
{ const _od2 = openDomains;
  openDomains = function () {
   _od2();
   try { const card = $('#modal .card'); if (card && !$('#bOpen')) { const b = document.createElement('button'); b.className = 'btn gold'; b.id = 'bOpen'; b.style.cssText = 'width:100%;margin-top:12px';
    b.textContent = WL('💰 Bugetul întregului proiect (toate studiourile)', '💰 Whole-project budget (all studios)'); b.onclick = openBudget; card.appendChild(b); } } catch (e) {}
  }; }
{ const st = document.createElement('style'); st.textContent = `
.blist{display:flex;flex-direction:column;gap:6px}
.bud{display:grid;grid-template-columns:auto auto 1fr auto;gap:10px;align-items:center;background:#151515;border:1px solid var(--line);border-radius:12px;padding:10px 12px;cursor:pointer;opacity:.55}
.bud.on{opacity:1;border-color:#5a4a28;background:#1a1712}
.bud input{width:18px;height:18px;accent-color:#d8b46e}.bic{font-size:20px}
.bn{font:600 13px Inter,Arial;display:flex;flex-direction:column}.bn small{color:var(--mut);font-weight:400;font-size:11px}
.bud b{font:700 14px Inter,Arial;color:var(--gold);white-space:nowrap}
.bbar{display:flex;height:22px;border-radius:999px;overflow:hidden;background:#222;margin:4px 0 12px}
.bbar i{display:flex;align-items:center;justify-content:center;font-style:normal;font-size:12px;min-width:2px}`; document.head.appendChild(st); }
