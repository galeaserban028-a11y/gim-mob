/* ================== ABONAMENTE (Stripe Payment Links) ==================
   Linkurile de plată vin din config.js (stripe.proM / proY / atM / atY / portal).
   Plata se leagă de contul online prin client_reference_id = id-ul utilizatorului Supabase,
   ca serverul (webhook) să poată activa planul după plată. */
const PAY = (window.ATELIA_CONFIG || {}).stripe || {};
const PLAN_DEF = [
 {id: 'free', n: WL('Gratuit', 'Free'), m: 0, y: 0, f: [WL('14 zile cu toate funcțiile', '14 days with every feature'), WL('Proiectare 3D în toate studiourile', '3D design in every studio'), WL('Preț instant', 'Instant price')]},
 {id: 'pro', n: 'Pro', m: 29, y: 290, best: 1, lm: 'proM', ly: 'proY', f: [WL('Oferte și prezentări PDF cu logo', 'Branded PDF quotes and presentations'), WL('Debitare, optimizare, etichete, DXF', 'Cut lists, nesting, labels, DXF'), WL('Devize, liste de cumpărături, debitare metal', 'Estimates, shopping lists, metal cut lists'), WL('Proiect din descriere cu AI', 'AI project from description'), WL('Cont online', 'Online account')]},
 {id: 'at', n: WL('Atelier', 'Workshop'), m: 59, y: 590, lm: 'atM', ly: 'atY', f: [WL('Tot din Pro', 'Everything in Pro'), WL('Fișiere CNC', 'CNC files'), WL('Liste de prețuri furnizori', 'Supplier price lists'), WL('Mai mulți utilizatori', 'Several users'), WL('Suport prioritar', 'Priority support')]}];
let planYear = false;
function payUrl(link) {
 const u = new URL(link), user = typeof cloudUser === 'function' ? cloudUser() : null;
 if (user && user.id) u.searchParams.set('client_reference_id', user.id);
 if (user && user.email) u.searchParams.set('prefilled_email', user.email);
 return u.toString();
}
function openPlans() {
 modalState = {plans: 1};
 const card = p => { const link = PAY[planYear ? p.ly : p.lm], price = planYear ? p.y : p.m;
  return `<div class="plcard${p.best ? ' best' : ''}">${p.best ? `<span class="plbadge">${WL('CEL MAI ALES', 'MOST CHOSEN')}</span>` : ''}<b>${esc(p.n)}</b>
  <div class="plamt">${price} €<small> / ${planYear ? WL('an', 'year') : WL('lună', 'month')}</small></div>${planYear && p.m ? `<small class="plsave">${WL('2 luni gratis', '2 months free')}</small>` : ''}
  <ul>${p.f.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
  ${p.id === 'free' ? `<button class="ckb" data-mclose>${WL('Continui gratuit', 'Continue free')}</button>` : link ? `<button class="btn${p.best ? ' gold' : ''}" data-buy="${esc(link)}">${WL('Abonează-te', 'Subscribe')}</button>` : `<button class="ckb" disabled>${WL('În curând', 'Coming soon')}</button>`}</div>`; };
 openModal(`${mhead(WL('Abonamente', 'Plans'), WL('Plătești sigur prin Stripe · anulezi oricând', 'Secure payment via Stripe · cancel any time'))}
 <div class="pltog"><button class="ckb${planYear ? '' : ' on'}" data-py="0">${WL('Lunar', 'Monthly')}</button><button class="ckb${planYear ? ' on' : ''}" data-py="1">${WL('Anual · 2 luni gratis', 'Yearly · 2 months free')}</button></div>
 <div class="plgrid">${PLAN_DEF.map(card).join('')}</div>
 <div class="stnote" style="margin-top:10px">${WL('Ofertă de lansare: Pro la 19 €/lună cu codul <b>LANSARE</b>, pentru primii 100 de clienți. Prețul final, cu taxe, apare pe pagina de plată înainte să plătești.', 'Launch offer: Pro at €19/month with code <b>LANSARE</b>, for the first 100 customers. The final price incl. taxes is shown on the payment page before you pay.')}
 ${PAY.portal ? `<br><a href="${esc(PAY.portal)}" target="_blank" rel="noopener">${WL('Ai deja abonament? Gestionează sau anulează-l aici', 'Already subscribed? Manage or cancel here')}</a>` : ''} · <a href="${LANG === 'en' ? 'en/refunds.html' : 'rambursare.html'}" target="_blank">${WL('Abonamente, anulare și rambursare', 'Subscriptions, cancellation and refunds')}</a></div>`, true);
 $$('[data-py]').forEach(b => b.onclick = () => { planYear = b.dataset.py === '1'; openPlans(); });
 $$('[data-mclose]').forEach(b => b.onclick = () => closeModal(true));
 $$('[data-buy]').forEach(b => b.onclick = () => {
  if (typeof cloudOn === 'function' && cloudOn() && !cloudUser()) { toast(WL('Creează-ți întâi contul online, ca abonamentul să se lege de el', 'Create your online account first, so the plan is linked to it')); return openProfile(); }
  window.open(payUrl(b.dataset.buy), '_blank', 'noopener');
 });
}
{
 const _od = openDomains;
 openDomains = function () { _od(); const tb = $('.trialbox'); if (tb && !tb.querySelector('#plBtn')) { tb.insertAdjacentHTML('beforeend', `<div style="margin-top:8px"><button class="btn gold" id="plBtn">${WL('Vezi abonamentele', 'See plans')}</button></div>`); $('#plBtn').onclick = openPlans; } };
 /* întoarcere de la plată */
 const q = new URLSearchParams(location.search);
 if (q.get('plata') === 'ok') { history.replaceState(null, '', location.pathname + location.hash); LS.set('atelia.paidAt', new Date().toISOString());
  setTimeout(() => toast(WL('Mulțumim! Plata a fost primită. Abonamentul se activează în câteva minute.', 'Thank you! Payment received. Your plan activates within minutes.')), 2500); }
 const st = document.createElement('style'); st.textContent = `
.pltog{display:flex;gap:6px;margin-bottom:12px}.pltog .ckb.on{border-color:var(--gold);color:var(--gold)}
.plgrid{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}
.plcard{position:relative;display:flex;flex-direction:column;gap:6px;background:#151515;border:1px solid var(--line);border-radius:14px;padding:14px}
.plcard>.ckb,.plcard>.btn{flex:none;min-height:42px;padding:10px 12px}
.plcard.best{border-color:var(--gold);background:#1c1810}.plcard>b{font-size:16px}.plamt{font:700 26px Inter,Arial;color:var(--gold)}.plamt small{font-size:13px;color:var(--mut);font-weight:500}
.plsave{color:#7fc79a;font-size:12px}.plcard ul{margin:4px 0 8px;padding-left:18px;font-size:13px;line-height:1.5;color:var(--txt);flex:1}
.plbadge{position:absolute;top:-9px;right:12px;background:var(--gold);color:#111;font:700 10px Inter,Arial;letter-spacing:.06em;border-radius:999px;padding:3px 8px}
@media(max-width:700px){.plgrid{grid-template-columns:1fr}}`; document.head.appendChild(st);
}
