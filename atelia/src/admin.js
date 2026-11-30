/* ================== PANOU DE ADMIN (Atelia) ==================
   Vizibil doar pentru contul de admin. Datele vin prin funcțiile admin_* din Supabase,
   care verifică pe server că ești adminul (nimeni altcineva nu le poate citi, chiar dacă vede butonul). */
const ADMIN_EMAILS = ((window.ATELIA_CONFIG || {}).adminEmails || ['galeaserban028@gmail.com']).map(e => e.toLowerCase());
const isAdminUI = () => { const u = typeof cloudUser === 'function' && cloudUser(); return !!(u && u.email && ADMIN_EMAILS.includes(u.email.toLowerCase())); };
let ADM = {tab: 'sum', q: '', users: null, stats: null};
const rpc = (fn, args = {}) => sbFetch('/rest/v1/rpc/' + fn, {method: 'POST', body: JSON.stringify(args)});
const dRO = v => v ? new Date(v).toLocaleDateString(LANG === 'en' ? 'en-GB' : 'ro-RO') : '—';
function admBtn() {
 let b = $('#bAdmin'); const show = isAdminUI();
 if (!show) { if (b) b.remove(); return; }
 if (b) return; const tb = $('#top .tb'), ref = $('#bPlans') || $('#bProfile'); if (!tb) return;
 b = document.createElement('button'); b.id = 'bAdmin'; b.className = 'admbtn'; b.textContent = '🛠 Admin'; b.onclick = openAdmin; tb.insertBefore(b, ref || tb.firstChild);
}
async function openAdmin() {
 if (!isAdminUI()) return toast(WL('Doar pentru admin', 'Admins only'));
 modalState = {admin: 1}; admRender(); admLoad();
}
async function admLoad() {
 try { if (ADM.tab === 'sum') ADM.stats = await rpc('admin_stats'); if (ADM.tab === 'users') ADM.users = await rpc('admin_users', {q: ADM.q}); if (ADM.tab === 'ann') ADM.ann = await admGetAnn(); admRender(); }
 catch (e) { ADM.err = /doar adminul|not admin/i.test(e.message) ? WL('Serverul nu te recunoaște ca admin. Rulează backend/admin.sql în Supabase și intră în contul tău.', 'The server does not recognise you as admin. Run backend/admin.sql in Supabase and sign in.') : /admin_|function|404/i.test(e.message) ? WL('Funcțiile de admin nu sunt încă instalate: rulează backend/admin.sql în Supabase → SQL Editor.', 'Admin functions are not installed yet: run backend/admin.sql in Supabase → SQL Editor.') : e.message; admRender(); }
}
async function admGetAnn() { const r = await sbFetch('/rest/v1/app_settings?key=eq.announce&select=value'); return (r && r[0] && r[0].value) || {on: false, text: '', link: ''}; }
function admRender() {
 const tabs = [['sum', WL('Rezumat', 'Overview')], ['users', WL('Utilizatori', 'Users')], ['ann', WL('Anunț în aplicație', 'In-app notice')], ['links', WL('Scurtături', 'Shortcuts')]];
 let body = '';
 if (ADM.err) body = `<div class="stwarn err">${esc(ADM.err)}</div>`;
 else if (ADM.tab === 'sum') { const s = ADM.stats;
  if (!s) body = `<div class="stnote">${WL('Se încarcă…', 'Loading…')}</div>`;
  else { const mrr = s.pro * 29 + s.at * 59, mx = Math.max(1, ...s.signups.map(x => x[1]));
   body = `<div class="stkpi admk">${[[s.users, WL('utilizatori', 'users')], [s.users7, WL('noi în 7 zile', 'new in 7 days')], [s.users30, WL('noi în 30 zile', 'new in 30 days')], [s.active7, WL('activi în 7 zile', 'active in 7 days')],
    [s.pro, WL('Pro plătit', 'paid Pro')], [s.at, WL('Atelier plătit', 'paid Workshop')], [s.gift, WL('planuri cadou', 'gifted plans')], [s.canceling, WL('anulează la final de perioadă', 'cancelling at period end')],
    ['≈ ' + mrr + ' €', WL('venit lunar estimat (MRR)', 'estimated monthly revenue (MRR)')], [s.projects, WL('proiecte salvate online', 'projects saved online')], [s.confirmed, WL('e-mailuri confirmate', 'confirmed e-mails')],
    [s.users ? Math.round((s.pro + s.at) / s.users * 1000) / 10 + '%' : '0%', WL('conversie în plătitori', 'paid conversion')]].map(([v, l]) => `<div><b>${esc(String(v))}</b><small>${esc(l)}</small></div>`).join('')}</div>
   <div class="sth" style="margin-top:12px">${WL('Înscrieri pe zi (30 de zile)', 'Sign-ups per day (30 days)')}</div><div class="admbars">${s.signups.length ? s.signups.map(([d, n]) => `<i title="${esc(d)}: ${n}" style="height:${Math.max(4, n / mx * 100)}%"></i>`).join('') : `<span class="stnote">${WL('Încă nicio înscriere în ultimele 30 de zile', 'No sign-ups in the last 30 days yet')}</span>`}</div>
   <div class="sth" style="margin-top:12px">${WL('Profiluri', 'Profiles')}</div><div class="stnote">${Object.entries(s.roles || {}).map(([r, n]) => `${esc((typeof ROLES !== 'undefined' && ROLES[r] && ROLES[r].n) || r)}: <b>${n}</b>`).join(' · ') || '—'}</div>
   <div class="stnote" style="margin-top:8px">${WL('Venitul exact, facturile și rambursările le vezi în Stripe (tab-ul Scurtături).', 'Exact revenue, invoices and refunds are in Stripe (Shortcuts tab).')}</div>`; } }
 else if (ADM.tab === 'users') { const U = ADM.users;
  body = `<div class="ckbtns" style="margin-bottom:8px"><input class="inp" id="admQ" placeholder="${WL('Caută după e-mail, nume, firmă…', 'Search e-mail, name, company…')}" value="${esc(ADM.q)}" style="flex:1"><button class="ckb" id="admGo">${WL('Caută', 'Search')}</button><button class="ckb" id="admCSV">CSV</button></div>
  ${!U ? `<div class="stnote">${WL('Se încarcă…', 'Loading…')}</div>` : `<div class="sttabw" style="max-height:55vh"><table class="sttab"><thead><tr><th>E-mail</th><th>${WL('Nume / firmă', 'Name / company')}</th><th>${WL('Profil', 'Role')}</th><th>${WL('Înscris', 'Joined')}</th><th>${WL('Ultima logare', 'Last login')}</th><th>Plan</th><th class="num">${WL('Proiecte', 'Projects')}</th><th></th></tr></thead><tbody>
  ${U.map(u => { const act = u.plan && u.period_end && new Date(u.period_end) > new Date();
   return `<tr><td>${esc(u.email)}${u.confirmed ? '' : ` <small>${WL('neconfirmat', 'unconfirmed')}</small>`}</td><td>${esc([u.name, u.company].filter(Boolean).join(' · ') || '—')}</td><td>${esc(u.role || '—')}</td><td>${dRO(u.created_at)}</td><td>${dRO(u.last_sign_in_at)}</td>
   <td>${act ? `<b style="color:var(--gold)">${u.plan === 'at' ? WL('Atelier', 'Workshop') : 'Pro'}</b> <small>${u.paid ? WL('plătit', 'paid') : WL('cadou', 'gift')} · ${new Date(u.period_end).getFullYear() > 2090 ? WL('pe viață', 'lifetime') : WL('până la ', 'until ') + dRO(u.period_end)}</small>` : `<small>${WL('gratuit', 'free')}</small>`}</td><td class="num">${u.projects}</td>
   <td><select class="inp admact" data-uid="${u.id}" style="height:32px;min-width:120px"><option value="">${WL('Acțiune…', 'Action…')}</option><option value="pro:31">${WL('Dă Pro 1 lună', 'Give Pro 1 month')}</option><option value="pro:366">${WL('Dă Pro 1 an', 'Give Pro 1 year')}</option><option value="at:366">${WL('Dă Atelier 1 an', 'Give Workshop 1 year')}</option><option value="at:life">${WL('Atelier pe viață', 'Workshop lifetime')}</option>${act && !u.paid ? `<option value="none">${WL('Scoate planul cadou', 'Remove gifted plan')}</option>` : ''}</select></td></tr>`; }).join('')}</tbody></table></div><div class="stnote" style="margin-top:6px">${U.length} ${WL('utilizatori', 'users')} · ${WL('abonamentele plătite se anulează sau rambursează din Stripe', 'paid plans are cancelled or refunded from Stripe')}</div>`}`; }
 else if (ADM.tab === 'ann') { const a = ADM.ann || {on: false, text: '', link: ''};
  body = `<div class="stnote" style="margin-bottom:8px">${WL('Mesajul apare sus, pentru toți utilizatorii, la următoarea deschidere a aplicației (ex. ofertă, mentenanță, noutăți).', 'The message shows at the top for every user the next time they open the app (offer, maintenance, news).')}</div>
  <label class="pf"><span>${WL('Text', 'Text')}</span><textarea class="inp" id="annT" rows="3" maxlength="240" style="width:100%">${esc(a.text || '')}</textarea></label>
  <label class="pf"><span>${WL('Link (opțional)', 'Link (optional)')}</span><input class="inp" id="annL" value="${esc(a.link || '')}" placeholder="https://…"></label>
  <label class="chk"><input type="checkbox" id="annOn"${a.on ? ' checked' : ''}><span>${WL('Afișează anunțul', 'Show the notice')}</span></label>
  <div class="ckbtns" style="margin-top:10px"><button class="btn gold" id="annSave">${WL('Salvează', 'Save')}</button></div>`; }
 else { const L = [['Stripe — ' + WL('plăți', 'payments'), 'https://dashboard.stripe.com/payments'], ['Stripe — ' + WL('abonamente', 'subscriptions'), 'https://dashboard.stripe.com/subscriptions'], ['Stripe — ' + WL('clienți', 'customers'), 'https://dashboard.stripe.com/customers'], ['Stripe — ' + WL('cupoane', 'coupons'), 'https://dashboard.stripe.com/coupons'], ['Stripe — webhook', 'https://dashboard.stripe.com/workbench/webhooks'],
  ['Supabase — ' + WL('utilizatori', 'users'), 'https://supabase.com/dashboard/project/kfgogdakhelzedjgbjms/auth/users'], ['Supabase — ' + WL('tabele', 'tables'), 'https://supabase.com/dashboard/project/kfgogdakhelzedjgbjms/editor'], ['Cloudflare — ' + WL('server AI + plăți', 'AI + payments server'), 'https://dash.cloudflare.com/2aec08a635b8f7ac3cad79c404aff27a/workers/services/view/atelia-ai/production'],
  ['GitHub — ' + WL('codul aplicației', 'app source'), 'https://github.com/galeaserban028-a11y/gim-mob'], [WL('Site-ul de prezentare', 'Marketing site'), 'site/']];
  body = `<div class="admlinks">${L.map(([n, u]) => `<a class="ckb" href="${u}" target="_blank" rel="noopener">${esc(n)} ↗</a>`).join('')}</div>`; }
 openModal(`${mhead('🛠 ' + WL('Panou de admin', 'Admin panel'), (cloudUser() || {}).email || '')}<div class="sttabs" style="margin-bottom:12px">${tabs.map(([k, n]) => `<button class="ckb${ADM.tab === k ? ' on' : ''}" data-admt="${k}">${esc(n)}</button>`).join('')}<button class="ckb" id="admRef">↻</button></div>${body}`, true);
 $$('[data-admt]').forEach(b => b.onclick = () => { ADM.tab = b.dataset.admt; ADM.err = null; admRender(); admLoad(); });
 $('#admRef').onclick = () => { ADM.err = null; admLoad(); };
 const go = $('#admGo'); if (go) { const run = () => { ADM.q = $('#admQ').value.trim().slice(0, 60); ADM.users = null; admRender(); admLoad(); }; go.onclick = run; $('#admQ').onkeydown = e => { if (e.key === 'Enter') run(); }; }
 const csv = $('#admCSV'); if (csv) csv.onclick = () => { const U = ADM.users || []; const q = v => '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"';
  saveFile('Atelia_utilizatori.csv', '﻿' + [['E-mail', 'Nume', 'Firmă', 'Profil', 'Telefon', 'Înscris', 'Ultima logare', 'Plan', 'Până la', 'Plătit', 'Proiecte'].map(q).join(';')].concat(U.map(u => [u.email, u.name, u.company, u.role, u.phone, dRO(u.created_at), dRO(u.last_sign_in_at), u.plan || 'gratuit', dRO(u.period_end), u.paid ? 'da' : 'nu', u.projects].map(q).join(';'))).join('\r\n')); };
 $$('.admact').forEach(s => s.onchange = async () => { const v = s.value; if (!v) return; const [p, d] = v.split(':');
  const until = d === 'life' ? '2099-12-31T00:00:00Z' : new Date(Date.now() + (+d) * 864e5).toISOString();
  try { await rpc('admin_set_plan', {uid: s.dataset.uid, p: v === 'none' ? null : p, until: v === 'none' ? null : until}); toast(WL('Gata', 'Done')); ADM.users = null; admLoad(); } catch (e) { toast(e.message); } });
 const sv = $('#annSave'); if (sv) sv.onclick = async () => { const val = {on: $('#annOn').checked, text: cleanTxt($('#annT').value, 240), link: /^https:\/\//.test($('#annL').value.trim()) ? $('#annL').value.trim().slice(0, 300) : ''};
  try { await sbFetch('/rest/v1/app_settings', {method: 'POST', headers: {Prefer: 'resolution=merge-duplicates,return=minimal'}, body: JSON.stringify({key: 'announce', value: val, updated_at: new Date().toISOString()})}); ADM.ann = val; toast(WL('Anunț salvat', 'Notice saved')); annShow(val); } catch (e) { toast(e.message); } };
}
/* anunțul pentru toți utilizatorii */
function annShow(a) { let el = $('#annBar'); if (!a || !a.on || !a.text) { if (el) el.remove(); return; }
 if (LS.get('atelia.annClosed') === a.text) return;
 if (!el) { el = document.createElement('div'); el.id = 'annBar'; document.body.appendChild(el); }
 el.innerHTML = `<span>📣 ${esc(a.text)}${a.link ? ` <a href="${esc(a.link)}" target="_blank" rel="noopener">${WL('Detalii', 'Details')}</a>` : ''}</span><button aria-label="${WL('Închide', 'Close')}">✕</button>`;
 el.querySelector('button').onclick = () => { LS.set('atelia.annClosed', a.text); el.remove(); }; }
{
 setTimeout(async () => { admBtn(); try { if (typeof cloudOn === 'function' && cloudOn()) annShow(await admGetAnn()); } catch (e) {} }, 2500);
 if (typeof cloudSignIn === 'function') { const _si = cloudSignIn, _so = cloudSignOut; cloudSignIn = async (...a) => { const r = await _si(...a); setTimeout(admBtn, 100); return r; }; cloudSignOut = async (...a) => { const r = await _so(...a); setTimeout(admBtn, 100); return r; }; }
 const st = document.createElement('style'); st.textContent = `
.admbtn{background:#1c1810;border:1px solid var(--gold);color:var(--gold);border-radius:999px;padding:7px 12px;font:700 12px Inter,Arial;cursor:pointer;white-space:nowrap;margin-right:6px}
.admact{background:#161616!important;color:var(--txt)!important;color-scheme:dark}#admGo,#admCSV{flex:0 0 auto;width:auto;padding:8px 14px}
.admk{grid-template-columns:repeat(4,1fr)}@media(max-width:700px){.admk{grid-template-columns:repeat(2,1fr)}}
.admbars{display:flex;align-items:flex-end;gap:3px;height:90px;background:#141414;border:1px solid var(--line);border-radius:10px;padding:8px}.admbars i{flex:1;background:var(--gold);border-radius:3px 3px 0 0;min-width:4px}
.admlinks{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:8px}.admlinks a{text-decoration:none;text-align:left}
#annBar{position:fixed;left:50%;transform:translateX(-50%);top:64px;z-index:58;background:#1c1810;border:1px solid var(--gold);color:var(--txt);border-radius:12px;padding:8px 10px 8px 14px;display:flex;gap:10px;align-items:center;font:500 13px Inter,Arial;max-width:94vw;box-shadow:0 6px 24px #0008}
#annBar a{color:var(--gold)}#annBar button{background:none;border:0;color:var(--mut);cursor:pointer;font-size:14px}`; document.head.appendChild(st);
}
