/* ============ Comenzi comune pe echipă (Supabase) ============
   Patronul creează echipa → primește un cod → designerii intră cu codul → toți văd aceleași comenzi.
   Local rămâne copia de lucru; la fiecare schimbare se trimite doar comanda modificată. */
function tmGet() { try { return JSON.parse(LS.get('atelia.team') || 'null'); } catch (e) { return null; } }
function tmSet(t) { LS.set('atelia.team', t ? JSON.stringify(t) : ''); }
const tmOn = () => !!(cloudOn() && cloudUser() && tmGet());
let tmBusy = false, tmLast = 0, tmErr = '';
function tmName() { const p = getProfile() || {}; return (p.name || (cloudUser() || {}).email || 'Designer').slice(0, 80); }
async function tmPushOne(o) { const t = tmGet(); if (!t) return;
 await sbFetch('/rest/v1/orders', {method: 'POST', headers: {Prefer: 'resolution=merge-duplicates,return=minimal'}, body: JSON.stringify({id: o.id, team_id: t.id, data: JSON.stringify(o), updated_at: new Date().toISOString()})}); }
async function tmDelOne(id) { const t = tmGet(); if (!t) return; await sbFetch(`/rest/v1/orders?team_id=eq.${t.id}&id=eq.${encodeURIComponent(id)}`, {method: 'DELETE'}); }
/* oSet: salvează local, apoi trimite doar ce s-a schimbat */
{ const _set = oSet; oSet = function (a) {
  const prev = oGet(), pm = Object.fromEntries(prev.map(o => [o.id, JSON.stringify(o)])), changed = [];
  a.forEach(o => { if (pm[o.id] !== JSON.stringify(o)) { o.upd = Date.now(); o.by = tmName(); changed.push(o); } });
  const gone = prev.filter(o => !a.some(x => x.id === o.id)).map(o => o.id);
  _set(a); if (!tmOn() || tmBusy) return;
  Promise.all(changed.map(o => tmPushOne(o).then(() => { o.sync = 1; })).concat(gone.map(tmDelOne)))
   .then(() => { if (changed.length) _set(oGet().map(o => (changed.find(c => c.id === o.id) ? Object.assign(o, {sync: 1}) : o))); tmErr = ''; })
   .catch(e => { tmErr = e.message; toast(WL('Comanda e salvată pe telefon, dar nu s-a trimis echipei: ', 'Saved on this device, not sent to the team: ') + e.message); }); }; }
/* aduce comenzile echipei și le îmbină cu cele locale (câștigă cea mai nouă) */
async function tmPull() {
 const t = tmGet(); if (!tmOn() || tmBusy) return false; tmBusy = true;
 try {
  const rows = await sbFetch(`/rest/v1/orders?team_id=eq.${t.id}&select=id,data&limit=1000`) || [];
  const remote = {}; rows.forEach(r => { try { remote[r.id] = JSON.parse(r.data); } catch (e) {} });
  const local = oGet(), out = [], toPush = [];
  for (const o of local) { const r = remote[o.id];
   if (r) { out.push((r.upd || 0) >= (o.upd || 0) ? Object.assign(r, {sync: 1}) : o); if ((o.upd || 0) > (r.upd || 0)) toPush.push(o); delete remote[o.id]; }
   else if (o.sync) { /* ștearsă de altcineva din echipă */ }
   else { out.push(o); toPush.push(o); } }
  Object.values(remote).forEach(r => out.push(Object.assign(r, {sync: 1})));
  out.sort((a, b) => (b.t || 0) - (a.t || 0));
  const changed = JSON.stringify(out) !== JSON.stringify(local);
  LS.set('atelia.orders', JSON.stringify(out));
  for (const o of toPush) { await tmPushOne(o); o.sync = 1; }
  if (toPush.length) LS.set('atelia.orders', JSON.stringify(out));
  tmLast = Date.now(); tmErr = ''; return changed || toPush.length > 0;
 } catch (e) { tmErr = e.message; if (/JWT|401|permission|row-level/i.test(e.message)) {} return false; }
 finally { tmBusy = false; }
}
async function tmMembers() { const t = tmGet(); if (!tmOn()) return []; try { return await sbFetch(`/rest/v1/team_members?team_id=eq.${t.id}&select=name,joined_at&order=joined_at`) || []; } catch (e) { return []; } }
function tmBar() {
 if (!cloudOn()) return '';
 const t = tmGet();
 if (!cloudUser()) return `<div class="tmbar"><span>👥 ${WL('Vrei ca tata și designerii să vadă aceleași comenzi? Intră în cont (👤 sus) și creează echipa atelierului.', 'Want the whole workshop to see the same orders? Sign in (👤) and create a team.')}</span></div>`;
 if (!t) return `<div class="tmbar"><span>👥 ${WL('Împarte comenzile cu echipa', 'Share orders with your team')}</span><button class="ckb" id="tmNew">${WL('Creează echipa atelierului', 'Create workshop team')}</button><button class="ckb" id="tmJoin">${WL('Am un cod de echipă', 'I have a team code')}</button></div>`;
 const ago = tmLast ? Math.round((Date.now() - tmLast) / 60000) : null;
 return `<div class="tmbar on"><span>👥 <b>${esc(t.name)}</b> · ${WL('cod', 'code')} <b class="tmcode">${esc(t.code)}</b> · <span id="tmSt">${tmErr ? '⚠️ ' + esc(tmErr) : ago == null ? WL('se sincronizează…', 'syncing…') : ago < 1 ? WL('sincronizat acum', 'synced just now') : WL(`sincronizat acum ${ago} min`, `synced ${ago} min ago`)}</span></span>
  <button class="ckb" id="tmSync">⟳</button><button class="ckb" id="tmInv">${WL('Invită', 'Invite')}</button><button class="ckb" id="tmInfo">${WL('Echipa', 'Team')}</button></div>`;
}
function tmBind() {
 const ask = (title, sub, ph, cb) => { openModal(`${mhead(title, sub)}<input class="inp" id="tmIn" placeholder="${ph}" maxlength="80" autocomplete="off"><div class="ckbtns" style="margin-top:10px"><button class="btn gold" id="tmOk">${WL('Continuă', 'Continue')}</button><button class="ckb" id="tmBack">${WL('← Înapoi', '← Back')}</button></div>`, true);
  $('#tmIn').focus(); $('#tmBack').onclick = () => openOrders(); $('#tmOk').onclick = async () => { const v = $('#tmIn').value.replace(/[<>]/g, '').trim(); if (!v) return; $('#tmOk').disabled = true; try { await cb(v); } catch (e) { toast(e.message); $('#tmOk').disabled = false; } }; };
 $('#tmNew') && ($('#tmNew').onclick = () => ask(WL('Echipa atelierului', 'Workshop team'), WL('Numele firmei sau al atelierului', 'Company or workshop name'), (getProfile() || {}).company || 'Gim Mob', async v => {
  const t = await sbFetch('/rest/v1/rpc/create_team', {method: 'POST', body: JSON.stringify({team_name: v, member_name: tmName()})}); tmSet(t); await tmPull(); openOrders(); toast(WL('Echipă creată. Trimite codul designerilor.', 'Team created. Send the code to your designers.')); }));
 $('#tmJoin') && ($('#tmJoin').onclick = () => ask(WL('Intră în echipă', 'Join a team'), WL('Codul de 8 caractere primit de la atelier', 'The 8-character code from your workshop'), 'A1B2C3D4', async v => {
  const t = await sbFetch('/rest/v1/rpc/join_team', {method: 'POST', body: JSON.stringify({team_code: v, member_name: tmName()})}); tmSet(t); await tmPull(); openOrders(); toast(WL('Ai intrat în echipa ', 'You joined ') + t.name); }));
 $('#tmSync') && ($('#tmSync').onclick = async () => { $('#tmSt').textContent = WL('se sincronizează…', 'syncing…'); await tmPull(); openOrders(); });
 $('#tmInv') && ($('#tmInv').onclick = () => { const t = tmGet(), msg = WL(`Intră în echipa „${t.name}” din Atelia Build ca să vezi comenzile atelierului: deschide ${location.origin}${location.pathname}, intră în cont, apoi Comenzi atelier → „Am un cod de echipă” → ${t.code}`, `Join “${t.name}” on Atelia Build: open ${location.origin}${location.pathname}, sign in, then Workshop orders → “I have a team code” → ${t.code}`);
  openModal(`${mhead(WL('Invită în echipă', 'Invite to team'), WL('Trimite mesajul pe WhatsApp sau copiază-l', 'Send it on WhatsApp or copy it'))}<textarea class="inp" rows="5" readonly>${esc(msg)}</textarea>
   <div class="ckbtns" style="margin-top:10px"><a class="btn gold" style="text-align:center;text-decoration:none" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(msg)}">WhatsApp</a><button class="ckb" id="tmCp">${WL('Copiază', 'Copy')}</button><button class="ckb" id="tmBack">${WL('← Înapoi', '← Back')}</button></div>
   <p style="color:var(--mut);font:400 11px/1.45 Inter,Arial;margin-top:8px">${WL('Oricine are codul poate vedea și modifica comenzile echipei. Trimite-l doar oamenilor din atelier.', 'Anyone with the code can see and edit team orders. Share it only with your workshop.')}</p>`, true);
  $('#tmCp').onclick = () => { try { navigator.clipboard.writeText(msg); toast(WL('Copiat', 'Copied')); } catch (e) {} }; $('#tmBack').onclick = () => openOrders(); });
 $('#tmInfo') && ($('#tmInfo').onclick = async () => { const t = tmGet(), M = await tmMembers();
  openModal(`${mhead('👥 ' + esc(t.name), WL('Cine vede comenzile', 'Who sees the orders'))}<div class="ocal">${M.map(m => `<div class="orow"><span>👤 ${esc(m.name || '—')}</span><small style="color:var(--mut)">${new Date(m.joined_at).toLocaleDateString(LANG === 'en' ? 'en-GB' : 'ro-RO')}</small></div>`).join('') || `<div class="oempty">—</div>`}</div>
   <div class="ckbtns" style="margin-top:12px"><button class="ckb" id="tmBack">${WL('← Înapoi', '← Back')}</button><button class="ckb" id="tmLeave">${WL('Ieși din echipă pe acest cont', 'Leave team')}</button></div>`, true);
  $('#tmBack').onclick = () => openOrders();
  $('#tmLeave').onclick = async () => { const b = $('#tmLeave'); if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = WL('Sigur? Comenzile rămân pe telefon, dar nu se mai sincronizează', 'Sure? Orders stay here but stop syncing'); return; }
   try { await sbFetch(`/rest/v1/team_members?team_id=eq.${t.id}&user_id=eq.${cloudUser().id}`, {method: 'DELETE'}); } catch (e) {}
   tmSet(null); LS.set('atelia.orders', JSON.stringify(oGet().map(o => { delete o.sync; return o; }))); openOrders(); }; });
}
{ const _oo = openOrders; let pulled = 0; openOrders = function (tab) { _oo.call(this, tab);
  try { const card = $('#modal .card'), st = card && card.querySelector('.ostats'); if (st && !$('#modal .tmbar')) { st.insertAdjacentHTML('beforebegin', tmBar()); tmBind();
   if (tmOn()) { const ps = card.querySelectorAll('p'); const last = ps[ps.length - 1]; if (last) last.textContent = WL('Comenzile se sincronizează cu toată echipa. Merg și fără internet — se trimit când revine semnalul.', 'Orders sync with the whole team. They work offline and are sent when you are back online.'); } } } catch (e) {}
  if (tmOn() && Date.now() - pulled > 20000) { pulled = Date.now(); tmPull().then(ch => { if (ch && $('#modal .tmbar') && $('#modal .ostats')) openOrders(LS.get('atelia.orders.tab')); }); } }; }
/* la pornire și când revii în aplicație: aduce comenzile echipei, ca să apară avertizarea de întârzieri */
setTimeout(() => { if (tmOn()) tmPull(); }, 4000);
document.addEventListener('visibilitychange', () => { if (!document.hidden && tmOn() && Date.now() - tmLast > 60000) tmPull(); });
{ const st = document.createElement('style'); st.textContent = `
.tmbar{display:flex;flex-wrap:wrap;align-items:center;gap:6px;background:#111;border:1px dashed var(--line);border-radius:12px;padding:8px 10px;margin:2px 0 10px;font:400 12px/1.4 Inter,Arial}
.tmbar>span{flex:1;min-width:200px}.tmbar.on{border-style:solid;border-color:#3f9a5f88}.tmbar .ckb{padding:7px 10px}.tmcode{color:var(--gold);letter-spacing:1px}`; document.head.appendChild(st); }
