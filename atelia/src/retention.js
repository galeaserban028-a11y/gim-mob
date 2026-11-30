/* ================== UȘOR DE FOLOSIT + MOTIVE SĂ REVII (Atelia) ==================
   Principii (fără trucuri înșelătoare): pași clari, progres vizibil, nimic pierdut, valoarea arătată la timp.
   1) „Primii pași”: o listă scurtă care se bifează singură pe măsură ce lucrezi (oamenii termină ce au început).
   2) „Salvat ✓” mereu vizibil, ca să ai încredere că nu pierzi munca.
   3) „Bine ai revenit”: reiei exact de unde ai rămas.
   4) Spre finalul testului: îți arătăm ce ai construit deja și cum păstrezi totul — o dată pe zi, ușor de închis. */
const RS_KEY = 'atelia.onb';
function onbGet() { try { return Object.assign({done: {}, hidden: false, stats: {edits: 0, exports: 0, sessions: 0}}, JSON.parse(LS.get(RS_KEY) || '{}')); } catch (e) { return {done: {}, hidden: false, stats: {edits: 0, exports: 0, sessions: 0}}; } }
function onbSet(o) { LS.set(RS_KEY, JSON.stringify(o)); }
const ONB = [
 {k: 'room', n: WL('Alege ce proiectezi', 'Pick what you design'), go: () => (typeof openStart === 'function' ? openStart() : openDomains())},
 {k: 'edit', n: WL('Modifică un corp (atinge-l)', 'Edit a cabinet (tap it)'), go: () => toast(WL('Atinge un corp în 3D, apoi trage de bulinele colorate sau scrie dimensiunile în dreapta', 'Tap a cabinet in 3D, then drag the coloured dots or type sizes on the right'))},
 {k: 'check', n: WL('Verifică proiectul', 'Check the project'), go: () => { const b = $('#tCheck'); if (b) b.click(); }},
 {k: 'export', n: WL('Scoate oferta PDF pentru client', 'Export the client quote PDF'), go: () => { const b = $('#tExp'); if (b) b.click(); }},
 {k: 'account', n: WL('Salvează în contul online', 'Save to your online account'), go: () => openProfile()}];
function onbMark(k) { const o = onbGet(); if (o.done[k]) return; o.done[k] = Date.now(); onbSet(o); onbRender();
 const n = ONB.filter(s => o.done[s.k]).length; if (n === ONB.length) toast(WL('Felicitări — știi tot ce îți trebuie! 🎉', 'Well done — you know everything you need! 🎉')); }
function onbRender() {
 const o = onbGet(), n = ONB.filter(s => o.done[s.k]).length; let el = $('#onbCard');
 if (o.hidden || n === ONB.length) { if (el) el.remove(); return; }
 if (!el) { el = document.createElement('div'); el.id = 'onbCard'; document.body.appendChild(el); }
 const open = !el.classList.contains('min');
 el.innerHTML = `<button class="onbhead" aria-expanded="${open}"><b>${WL('Primii pași', 'First steps')}</b><span class="onbbar"><i style="width:${n / ONB.length * 100}%"></i></span><small>${n}/${ONB.length}</small></button>
 <div class="onbbody">${ONB.map(s => `<button class="onbitem${o.done[s.k] ? ' ok' : ''}" data-onb="${s.k}"><span>${o.done[s.k] ? '✓' : '○'}</span>${esc(s.n)}</button>`).join('')}<button class="onbhide">${WL('Ascunde', 'Hide')}</button></div>`;
 el.querySelector('.onbhead').onclick = () => { el.classList.toggle('min'); };
 el.querySelectorAll('[data-onb]').forEach(b => b.onclick = () => { const s = ONB.find(x => x.k === b.dataset.onb); if (s) s.go(); });
 el.querySelector('.onbhide').onclick = () => { const q = onbGet(); q.hidden = true; onbSet(q); el.remove(); toast(WL('Îi găsești oricând la Ajutor (?)', 'Find them any time under Help (?)')); };
}
{
 /* pașii se bifează singuri */
 if (typeof mutate === 'function') { const _m = mutate; mutate = function (fn) { const r = _m(fn); const o = onbGet(); o.stats.edits++; onbSet(o); if (o.stats.edits >= 2) onbMark('edit'); return r; }; }
 document.addEventListener('click', e => { if (e.target.closest && e.target.closest('#tCheck')) onbMark('check'); }, true);
 const _sf2 = saveFile, _pp2 = pagesToPDF;
 saveFile = async (fn, d) => { const r = await _sf2(fn, d); if (r !== false && /\.(pdf|csv|dxf|png|zip)$/i.test(fn)) { const o = onbGet(); o.stats.exports++; onbSet(o); onbMark('export'); } return r; };
 pagesToPDF = async (p, fn) => { const r = await _pp2(p, fn); if (r !== false) onbMark('export'); return r; };
 if (typeof openStart === 'function') { const _os = openStart; openStart = function () { _os(); setTimeout(() => $$('[data-ms],[data-rec],#stCont').forEach(b => b.addEventListener('click', () => onbMark('room'))), 0); }; }
 if (typeof stOpen === 'function') { const _so = stOpen; stOpen = function (id) { _so(id); onbMark('room'); }; }
 if (typeof cloudSignIn === 'function') { const _si = cloudSignIn; cloudSignIn = async (...a) => { const r = await _si(...a); onbMark('account'); return r; }; }
 /* „Salvat ✓” lângă numele proiectului */
 if (typeof updateTop === 'function') { const _ut = updateTop; updateTop = function () { _ut(); const pn = $('#pname'); if (pn && !pn.querySelector('.svd')) pn.insertAdjacentHTML('beforeend', ` <span class="svd" title="${WL('Proiectul se salvează automat', 'The project saves automatically')}">· ${WL('salvat', 'saved')} ✓</span>`); }; }
 /* la pornire */
 setTimeout(() => {
  const o = onbGet(), last = +(LS.get('atelia.lastSeen') || 0); o.stats.sessions++; onbSet(o); LS.set('atelia.lastSeen', String(Date.now()));
  if (cloudUser && cloudUser()) onbMark('account');
  const M = $('#modal'), stApp = $('#stApp');
  if (last && Date.now() - last > 6 * 3600e3 && S && S.items && S.items.length && (!M || M.hidden) && (!stApp || stApp.hidden) && LS.get('atelia.welcome') === '1')
   toast(WL(`Bine ai revenit! Am păstrat „${S.name}” exact cum l-ai lăsat.`, `Welcome back! “${S.name}” is exactly as you left it.`));
  let tries = 0; const waitW = () => { if (LS.get('atelia.welcome') === '1') return onbRender(); if (++tries < 90) setTimeout(waitW, 2000); }; waitW();
  /* spre finalul testului: ce ai construit + cum păstrezi (o dată pe zi) */
  const left = typeof trialLeft === 'function' ? trialLeft() : 99, today = new Date().toDateString();
  if (left <= 3 && !(typeof planActive === 'function' && planActive()) && LS.get('atelia.nudge') !== today) {
   LS.set('atelia.nudge', today); let projects = 0; try { projects = Object.keys(localProjects()).length + 1; } catch (e) {}
   const el = document.createElement('div'); el.id = 'trialNudge';
   el.innerHTML = `<div><b>${left > 0 ? WL(`Mai ai ${left} ${left === 1 ? 'zi' : 'zile'} de test`, `${left} trial ${left === 1 ? 'day' : 'days'} left`) : WL('Testul s-a încheiat', 'Your trial has ended')}</b><small>${WL(`Până acum: ${projects} ${projects === 1 ? 'proiect' : 'proiecte'}, ${o.stats.exports} exporturi. Proiectele rămân ale tale; ofertele și debitarea continuă cu Pro — la lansare 19 €/lună.`, `So far: ${projects} projects, ${o.stats.exports} exports. Your projects stay yours; quotes and cut lists continue with Pro — €19/month at launch.`)}</small></div>
   <button class="plbtn" data-plans>${WL('Vezi abonamentele', 'See plans')}</button><button class="tnx" aria-label="${WL('Închide', 'Close')}">✕</button>`;
   document.body.appendChild(el); el.querySelector('.tnx').onclick = () => el.remove(); el.querySelector('[data-plans]').addEventListener('click', () => el.remove());
  }
 }, 3500);
 /* „Primii pași” și din Ajutor */
 if (typeof openHelp === 'function') { const _oh = openHelp; openHelp = function () { _oh(); const M = $('#modal .card'); if (M && !M.querySelector('#onbReset')) { M.insertAdjacentHTML('beforeend', `<div class="ckbtns" style="margin-top:12px"><button class="ckb" id="onbReset">✓ ${WL('Arată „Primii pași”', 'Show “First steps”')}</button></div>`); $('#onbReset').onclick = () => { const o = onbGet(); o.hidden = false; onbSet(o); closeModal(true); onbRender(); }; } }; }
 const st = document.createElement('style'); st.textContent = `
#onbCard{position:fixed;left:92px;bottom:16px;z-index:40;width:270px;background:#141414;border:1px solid #5a4a28;border-radius:14px;box-shadow:0 10px 30px #0009;font-family:Inter,Arial;overflow:hidden}
#onbCard .onbhead{display:flex;align-items:center;gap:8px;width:100%;background:#1c1810;border:0;color:var(--txt);padding:10px 12px;cursor:pointer;font-size:13px}
#onbCard .onbbar{flex:1;height:6px;background:#2a2a2a;border-radius:99px;overflow:hidden}#onbCard .onbbar i{display:block;height:100%;background:var(--gold)}
#onbCard small{color:var(--mut)}#onbCard.min .onbbody{display:none}
#onbCard .onbbody{display:flex;flex-direction:column;padding:6px}
#onbCard .onbitem{display:flex;gap:8px;align-items:center;text-align:left;background:none;border:0;color:var(--txt);padding:8px;border-radius:8px;cursor:pointer;font-size:13px}
#onbCard .onbitem:hover{background:#1d1d1d}#onbCard .onbitem span{color:var(--gold);width:14px}#onbCard .onbitem.ok{color:var(--mut);text-decoration:line-through}
#onbCard .onbhide{background:none;border:0;color:var(--mut);font-size:11px;padding:6px;cursor:pointer;align-self:flex-end}
#pname .svd{color:#5fbf7f;font-size:12px;font-weight:500}
#trialNudge{position:fixed;right:16px;bottom:16px;z-index:58;max-width:420px;display:flex;gap:10px;align-items:center;background:#1c1810;border:1px solid var(--gold);border-radius:14px;padding:12px 12px 12px 16px;box-shadow:0 10px 30px #0009;font-family:Inter,Arial}
#trialNudge b{display:block;font-size:14px;color:var(--gold)}#trialNudge small{color:var(--txt);font-size:12px;line-height:1.4}#trialNudge .tnx{background:none;border:0;color:var(--mut);cursor:pointer}
@media(max-width:860px){#onbCard{left:8px;right:8px;width:auto;bottom:calc(84px + env(safe-area-inset-bottom))}#onbCard:not(.open-m){}#trialNudge{left:8px;right:8px;max-width:none;bottom:8px}}`; document.head.appendChild(st);
 /* pe telefon pornește strâns, ca să nu acopere lucrul */
 if (matchMedia('(max-width:860px)').matches) setTimeout(() => { const c = $('#onbCard'); if (c) c.classList.add('min'); }, 3600);
}
