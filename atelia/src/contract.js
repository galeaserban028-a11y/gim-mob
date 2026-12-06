/* ============ Contract + proces-verbal de predare (din bugetul proiectului) ============
   Model orientativ: designerul completează clientul, termenul, avansul și garanția → PDF gata de semnat. */
function ctGet() { try { return Object.assign({cli: '', adr: '', tel: '', cnp: '', days: 30, pay: '50,40,10', war: 24, mont: true, nr: ''}, JSON.parse(LS.get('atelia.ct') || '{}')); } catch (e) { return {cli: '', adr: '', tel: '', cnp: '', days: 30, pay: '50,40,10', war: 24, mont: true, nr: ''}; } }
function ctItems() {
 let sel; try { sel = JSON.parse(LS.get('atelia.bud') || 'null'); } catch (e) { sel = null; }
 const items = bAll(); if (!sel) sel = Object.fromEntries(items.map(i => [i.id, i.id !== 'arh' && i.net > 0]));
 return items.filter(i => sel[i.id] && i.net > 0);
}
function ctPay(s) { let a = String(s).split(/[,; ]+/).map(Number).filter(v => v > 0); const t = a.reduce((x, y) => x + y, 0); if (!a.length || Math.abs(t - 100) > .5) a = [50, 40, 10]; return a; }
/* scriere text pe pagini A4 cu paginare automată */
function ctWriter() {
 const pages = []; let pg, x, m, y; const W = 1240, H = 1754;
 const np = () => { pg = newPage(false); x = pg.x; m = pg.mm; pages.push(pg); y = m(20); };
 np();
 const need = (h) => { if (y + h > H - m(18)) np(); };
 const para = (t, o = {}) => { const fs = o.fs || 3.4; x.font = `${o.b ? 700 : 400} ${m(fs)}px Inter,Arial`; x.fillStyle = o.c || '#1a1a1a'; x.textAlign = o.center ? 'center' : 'left';
  const lh = m(fs * 1.45), maxW = W - m(30) - (o.ind ? m(5) : 0); let line = '';
  const out = (l) => { need(lh); x.font = `${o.b ? 700 : 400} ${m(fs)}px Inter,Arial`; x.fillStyle = o.c || '#1a1a1a'; x.textAlign = o.center ? 'center' : 'left'; x.fillText(l.trim(), o.center ? W / 2 : m(15) + (o.ind ? m(5) : 0), y); y += lh; };
  for (const w of String(t).split(' ')) { if (x.measureText(line + w).width > maxW && line) { out(line); line = ''; } line += w + ' '; } out(line); y += m(o.gap == null ? 1.5 : o.gap); x.textAlign = 'left'; };
 const rule = () => { need(m(4)); x.strokeStyle = '#c9a55a'; x.lineWidth = m(.5); x.beginPath(); x.moveTo(m(15), y); x.lineTo(W - m(15), y); x.stroke(); y += m(5); };
 const sign = (a, b) => { need(m(40)); y += m(8); x.font = `700 ${m(3.4)}px Inter,Arial`; x.fillStyle = '#111'; x.fillText(a, m(15), y); x.fillText(b, m(115), y); y += m(6);
  x.font = `400 ${m(3)}px Inter,Arial`; x.fillStyle = '#555'; x.fillText(WL('Nume, semnătură (și ștampilă)', 'Name, signature (and stamp)'), m(15), y); x.fillText(WL('Nume, semnătură', 'Name, signature'), m(115), y); y += m(16);
  x.strokeStyle = '#999'; x.lineWidth = 1; x.beginPath(); x.moveTo(m(15), y); x.lineTo(m(85), y); x.moveTo(m(115), y); x.lineTo(m(195), y); x.stroke(); y += m(8); };
 const box = (t) => { need(m(7)); x.strokeStyle = '#888'; x.lineWidth = 1.5; x.strokeRect(m(15), y - m(3.2), m(3.6), m(3.6)); x.font = `400 ${m(3.2)}px Inter,Arial`; x.fillStyle = '#222'; x.fillText(t, m(21), y); y += m(6.5); };
 const foot = () => pages.forEach((p, i) => { p.x.font = `400 ${p.mm(2.6)}px Inter,Arial`; p.x.fillStyle = '#888'; p.x.textAlign = 'center';
  p.x.fillText(`${WL('Model orientativ generat cu Atelia Build — verificați-l cu un jurist înainte de semnare', 'Template generated with Atelia Build — have it checked by a lawyer before signing')} · ${i + 1}/${pages.length}`, W / 2, H - p.mm(8)); p.x.textAlign = 'left'; });
 return {pages, para, rule, sign, box, foot, gap: (v) => { y += m(v); }};
}
function ctDate(d) { return d.toLocaleDateString(LANG === 'en' ? 'en-GB' : 'ro-RO'); }
async function contractPDF(C, items) {
 const p = getProfile() || {}, net = items.reduce((a, i) => a + i.net, 0), V = vatInfo(net), pay = ctPay(C.pay), D = ctWriter(), P = D.para;
 const firm = p.company || p.name || '…………………………', nr = C.nr || (new Date().toISOString().slice(2, 10).replace(/-/g, '') + '-1');
 P(WL('CONTRACT DE EXECUȚIE LUCRĂRI ȘI FURNIZARE', 'WORKS AND SUPPLY CONTRACT'), {fs: 5.6, b: 1, center: 1, gap: 1});
 P(`${WL('Nr.', 'No.')} ${nr} ${WL('din', 'of')} ${ctDate(new Date())}`, {center: 1, c: '#555', gap: 4}); D.rule();
 P(WL('1. Părțile contractante', '1. Parties'), {b: 1, fs: 3.8});
 P(`1.1. ${firm}${p.cui ? ', CUI ' + p.cui : ''}${p.city ? ', ' + WL('cu sediul în', 'based in') + ' ' + p.city : ''}${p.phone ? ', tel. ' + p.phone : ''}${p.email ? ', e-mail ' + p.email : ''}, ${WL('denumit în continuare PRESTATOR', 'hereinafter the CONTRACTOR')};`, {ind: 1});
 P(`1.2. ${C.cli || '…………………………'}${C.cnp ? ', ' + C.cnp : ''}${C.adr ? ', ' + WL('domiciliat / cu sediul în', 'address') + ' ' + C.adr : ''}${C.tel ? ', tel. ' + C.tel : ''}, ${WL('denumit în continuare BENEFICIAR.', 'hereinafter the CLIENT.')}`, {ind: 1, gap: 3});
 P(WL('2. Obiectul contractului', '2. Subject'), {b: 1, fs: 3.8});
 P(WL(`2.1. Prestatorul execută și livrează${C.mont ? ', inclusiv montajul,' : ''} lucrările de mai jos, conform proiectului și ofertei anexate (Anexa 1), care fac parte din contract:`, `2.1. The Contractor executes and delivers${C.mont ? ', including installation,' : ''} the works below, according to the attached design and quote (Annex 1), which are part of this contract:`), {ind: 1});
 items.forEach(i => P(`•  ${i.n}${i.name ? ' — ' + i.name : ''}: ${money(i.net)} ${WL('fără TVA', 'excl. VAT')}`, {ind: 1, gap: .5})); D.gap(3);
 P(WL('3. Prețul', '3. Price'), {b: 1, fs: 3.8});
 P(`3.1. ${WL('Prețul total este', 'The total price is')} ${money(net)} ${WL('fără TVA', 'excl. VAT')}${V.payer ? `, ${WL('la care se adaugă TVA', 'plus VAT')} ${VAT_RATE}% (${money(V.vat)}), ${WL('total', 'total')} ${money(V.gross)}` : ` (${WL('prestatorul nu este plătitor de TVA', 'the Contractor is not VAT-registered')})`}.`, {ind: 1});
 P(WL('3.2. Orice lucrare sau modificare cerută în afara proiectului se stabilește în scris, prin act adițional, cu preț și termen separate.', '3.2. Any work or change outside the design is agreed in writing by addendum, with its own price and deadline.'), {ind: 1, gap: 3});
 P(WL('4. Modalitatea de plată', '4. Payment'), {b: 1, fs: 3.8});
 const when = [WL('la semnarea contractului (avans)', 'on signing (advance)'), WL('la livrare / începerea montajului', 'on delivery / start of installation'), WL('la recepție, după semnarea procesului-verbal', 'on handover, after signing the acceptance report')];
 pay.forEach((v, i) => P(`4.${i + 1}. ${v}% — ${money((V.payer ? V.gross : net) * v / 100)} — ${when[Math.min(i, 2)]}${i > 2 ? ' (' + (i + 1) + ')' : ''};`, {ind: 1, gap: .5})); D.gap(3);
 P(WL('5. Termenul de execuție', '5. Deadline'), {b: 1, fs: 3.8});
 P(WL(`5.1. Lucrările se finalizează în ${C.days} zile lucrătoare de la plata avansului și confirmarea finală a măsurătorilor la fața locului.`, `5.1. Works are completed within ${C.days} working days from payment of the advance and final confirmation of on-site measurements.`), {ind: 1});
 P(WL('5.2. Termenul se prelungește cu durata întârzierilor cauzate de beneficiar (acces, plăți, modificări) sau de forța majoră.', '5.2. The deadline is extended by delays caused by the Client (access, payments, changes) or by force majeure.'), {ind: 1, gap: 3});
 P(WL('6. Obligațiile părților', '6. Obligations'), {b: 1, fs: 3.8});
 P(WL('6.1. Prestatorul: execută lucrările cu materialele din ofertă, la calitatea convenită; anunță din timp data livrării și a montajului; lasă locul curat după montaj.', '6.1. Contractor: executes the works with the quoted materials and agreed quality; announces delivery and installation dates in advance; leaves the site clean.'), {ind: 1});
 P(WL('6.2. Beneficiarul: plătește la termenele stabilite; asigură accesul, spațiul liber și utilitățile necesare; comunică în scris orice modificare.', '6.2. Client: pays on time; provides access, a clear space and utilities; communicates any change in writing.'), {ind: 1, gap: 3});
 P(WL('7. Recepția și garanția', '7. Handover and warranty'), {b: 1, fs: 3.8});
 P(WL('7.1. La final, părțile semnează procesul-verbal de predare-primire (Anexa 2), cu eventualele observații și termenul de remediere.', '7.1. At the end, the parties sign the handover report (Annex 2), with any remarks and the remedy deadline.'), {ind: 1});
 P(WL(`7.2. Prestatorul acordă o garanție de ${C.war} luni de la recepție, pentru defectele de execuție și de material. Garanția nu acoperă uzura normală, folosirea necorespunzătoare, umezeala sau intervențiile altor persoane.`, `7.2. The Contractor grants a ${C.war}-month warranty from handover for workmanship and material defects. It does not cover normal wear, misuse, moisture or third-party interventions.`), {ind: 1, gap: 3});
 P(WL('8. Forța majoră și litigii', '8. Force majeure and disputes'), {b: 1, fs: 3.8});
 P(WL('8.1. Forța majoră, dovedită, exonerează de răspundere partea care o invocă, pe durata ei.', '8.1. Proven force majeure releases the invoking party from liability for its duration.'), {ind: 1});
 P(WL('8.2. Neînțelegerile se rezolvă pe cale amiabilă; în caz contrar, de instanța competentă de la sediul prestatorului.', '8.2. Disputes are settled amicably; otherwise by the competent court at the Contractor\'s seat.'), {ind: 1});
 P(WL('8.3. Contractul s-a încheiat în două exemplare, câte unul pentru fiecare parte.', '8.3. This contract is made in two copies, one for each party.'), {ind: 1, gap: 4});
 D.sign(WL('PRESTATOR', 'CONTRACTOR'), WL('BENEFICIAR', 'CLIENT'));
 /* Anexa 2: proces-verbal */
 D.gap(400); // forțează pagină nouă
 P(WL('Anexa 2 — PROCES-VERBAL DE PREDARE-PRIMIRE', 'Annex 2 — HANDOVER AND ACCEPTANCE REPORT'), {fs: 5, b: 1, center: 1, gap: 1});
 P(`${WL('la contractul nr.', 'to contract no.')} ${nr} · ${WL('data', 'date')}: ____ / ____ / ________`, {center: 1, c: '#555', gap: 4}); D.rule();
 P(`${WL('Încheiat între', 'Made between')} ${firm} (${WL('prestator', 'contractor')}) ${WL('și', 'and')} ${C.cli || '…………………………'} (${WL('beneficiar', 'client')})${C.adr ? ', ' + WL('la adresa', 'at') + ' ' + C.adr : ''}.`, {gap: 3});
 P(WL('S-au predat și s-au verificat:', 'Delivered and checked:'), {b: 1});
 items.forEach(i => D.box(`${i.n}${i.name ? ' — ' + i.name : ''}`)); D.gap(2);
 P(WL('Verificări la recepție:', 'Checks at handover:'), {b: 1});
 [WL('Dimensiunile corespund proiectului', 'Sizes match the design'), WL('Ușile și sertarele se închid corect, fără frecări', 'Doors and drawers close correctly'), WL('Finisajele sunt fără zgârieturi sau ciobituri vizibile', 'Finishes have no visible scratches or chips'), WL('Electrocasnicele / instalațiile încastrate sunt montate (dacă e cazul)', 'Built-in appliances / fittings installed (if any)'), WL('Locul a fost lăsat curat', 'Site left clean')].forEach(D.box); D.gap(3);
 P(WL('Observații și remedieri (cu termen):', 'Remarks and remedies (with deadline):'), {b: 1});
 for (let i = 0; i < 5; i++) P('_______________________________________________________________________________________', {c: '#aaa', gap: 2});
 P(WL(`Beneficiarul declară că a primit lucrările${C.mont ? ' montate' : ''}. Garanția de ${C.war} luni curge de la data acestui proces-verbal.`, `The Client confirms receipt of the works${C.mont ? ', installed' : ''}. The ${C.war}-month warranty starts on the date of this report.`), {gap: 3});
 D.sign(WL('A predat', 'Handed over by'), WL('A primit', 'Received by'));
 D.foot();
 const safe = (C.cli || 'client').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^\w-]+/g, '_');
 await pagesToPDF(D.pages, `Atelia_Contract_${safe}.pdf`);
}
function openContract() {
 const C = ctGet(), items = ctItems(), net = items.reduce((a, i) => a + i.net, 0);
 const f = (k, l, ph, t = 'text') => `<label class="pf"><span>${l}</span><input class="inp" data-ct="${k}" type="${t}" value="${esc(String(C[k]))}" placeholder="${ph}" autocomplete="off"></label>`;
 openModal(`${mhead(WL('📝 Contract + proces-verbal', '📝 Contract + handover report'), WL('Din bugetul proiectului — completezi clientul și condițiile', 'From the project budget — fill in the client and terms'))}
  <div class="ctsum">${items.length ? items.map(i => `<span>${i.ic} ${esc(i.n)} <b>${money(i.net)}</b></span>`).join('') : `<i>${WL('Nicio lucrare selectată în buget.', 'Nothing selected in the budget.')}</i>`}<span class="ctt">${WL('Total fără TVA', 'Total excl. VAT')} <b>${money(net)}</b></span></div>
  <div class="ctgrid">${f('cli', WL('Client (nume / firmă)', 'Client (name / company)'), 'Ion Popescu')}${f('tel', WL('Telefon client', 'Client phone'), '07…')}
  ${f('adr', WL('Adresa lucrării', 'Site address'), WL('Str. …, Timișoara', 'Street …, City'))}${f('cnp', WL('CI / CUI client (opțional)', 'ID / company no. (optional)'), '')}
  ${f('days', WL('Termen (zile lucrătoare)', 'Deadline (working days)'), '30', 'number')}${f('war', WL('Garanție (luni)', 'Warranty (months)'), '24', 'number')}
  ${f('pay', WL('Tranșe de plată % (avans, livrare, recepție)', 'Payment stages % (advance, delivery, handover)'), '50,40,10')}${f('nr', WL('Nr. contract (opțional)', 'Contract no. (optional)'), WL('automat', 'auto'))}</div>
  <label class="ckrow" style="margin-top:8px"><input type="checkbox" id="ctMont"${C.mont ? ' checked' : ''}> ${WL('Include montajul', 'Includes installation')}</label>
  <div class="ckbtns" style="margin-top:12px"><button class="btn gold" id="ctPDF"${items.length ? '' : ' disabled'}>${WL('Generează contractul PDF', 'Generate contract PDF')}</button><button class="ckb" id="ctBack">${WL('← Înapoi la buget', '← Back to budget')}</button></div>
  <p style="color:var(--mut);font:400 11px/1.45 Inter,Arial;margin-top:10px">${WL('Datele firmei tale se iau din Profil. Documentul e un model orientativ, nu consultanță juridică — verifică-l cu un jurist înainte de a-l folosi.', 'Your company details come from your Profile. This is a template, not legal advice — have it checked by a lawyer before use.')}</p>`, true);
 const save = () => { $$('#modal [data-ct]').forEach(e => { const k = e.dataset.ct; C[k] = e.type === 'number' ? Math.max(1, Math.min(999, +e.value || 1)) : e.value.replace(/[<>]/g, '').slice(0, 140); }); C.mont = $('#ctMont').checked; LS.set('atelia.ct', JSON.stringify(C)); };
 $$('#modal [data-ct]').forEach(e => e.onchange = save); $('#ctMont').onchange = save;
 $('#ctBack').onclick = openBudget;
 $('#ctPDF').onclick = () => { save(); if (!C.cli.trim()) { toast(WL('Scrie numele clientului', 'Enter the client name')); $('#modal [data-ct="cli"]').focus(); return; } contractPDF(C, items).catch(e => toast(e.message)); };
}
{ const _ob = openBudget; openBudget = function () { _ob.apply(this, arguments);
  try { const b = $('#bPDF'); if (b && !$('#bContract')) { const c = document.createElement('button'); c.className = 'ckb'; c.id = 'bContract'; c.textContent = WL('📝 Contract + proces-verbal', '📝 Contract + handover'); c.onclick = openContract; b.after(c); } } catch (e) {} }; }
{ const st = document.createElement('style'); st.textContent = `
.ctsum{display:flex;flex-wrap:wrap;gap:6px;margin:4px 0 12px}.ctsum span{background:#151515;border:1px solid var(--line);border-radius:999px;padding:5px 10px;font:500 12px Inter,Arial}.ctsum b{color:var(--gold);margin-left:4px}
.ctsum .ctt{border-color:#c9a55a;background:#1c1810}
.ctgrid{display:grid;grid-template-columns:1fr 1fr;gap:8px 10px}@media(max-width:620px){.ctgrid{grid-template-columns:1fr}}`; document.head.appendChild(st); }
