/* ============ Studio mobilă — vedere de om ============
   Butonul „👁 Om” din bara 3D: camera la 1,6 m, din colțurile camerei, ca și cum clientul ar sta în bucătărie. */
let MEYE = -1;
{ const _setCam = setCam;
  setCam = function (k, instant) {
   if (k !== 'eye') { MEYE = -1; return _setCam(k, instant); }
   const R = S.room, W = R.w * MM, D = R.d * MM, H = R.h * MM; MEYE = (MEYE + 1) % 3;
   const pos = [new THREE.Vector3(W / 2, Math.min(1.6, H - .3), D + 1.3), new THREE.Vector3(W * .12, Math.min(1.6, H - .3), D + 1.3), new THREE.Vector3(W * .88, Math.min(1.6, H - .3), D + 1.3)][MEYE];
   const tgt = new THREE.Vector3(W / 2, 1.15, D * .25);
   if (instant) { camera.position.copy(pos); controls.target.copy(tgt); controls.update(); }
   else camAnim = {p0: camera.position.clone(), t0: controls.target.clone(), p1: pos, t1: tgt, t: 0};
   toast(WL(`Vedere de om · ${['din mijloc', 'din stânga', 'din dreapta'][MEYE]} · apasă din nou pentru alt unghi`, `Eye level · ${['centre', 'left', 'right'][MEYE]} · tap again for another angle`));
  }; }
(() => { const vb = $('#viewbar'); if (!vb || vb.querySelector('[data-cam="eye"]')) return;
  const b = document.createElement('button'); b.dataset.cam = 'eye'; b.textContent = '👁 ' + WL('Om', 'Eye'); b.title = WL('Vedere la nivelul ochilor', 'Eye-level view');
  const f = vb.querySelector('[data-cam="front"]'); f ? f.after(b) : vb.appendChild(b);
  b.addEventListener('click', () => { if (!vb.querySelector('[data-cam="eye"]').onclick) { $$('#viewbar [data-cam]').forEach(x => x.classList.toggle('on', x === b)); setCam('eye'); } }); })();

/* ============ Ofertă în 3 variante (Standard / Plus / Premium) ============
   Clientul alege între trei niveluri de finisaj în loc de „da/nu” la un singur preț. */
const TIERS_DEF = [
 {k: 'std', n: WL('Standard', 'Standard'), f: 1, d: WL('PAL melaminat Egger, cant ABS, balamale și glisiere cu închidere lentă', 'Egger melamine board, ABS edging, soft-close hinges and runners')},
 {k: 'plus', n: WL('Plus', 'Plus'), f: 1.3, d: WL('Fronturi MDF folie / lucioase, sertare metalice cu închidere lentă, mânere premium', 'Foil / gloss MDF fronts, metal soft-close drawers, premium handles')},
 {k: 'pro', n: WL('Premium', 'Premium'), f: 1.7, d: WL('Fronturi MDF vopsit, sertare Blum, iluminare LED sub corpuri, push-to-open', 'Painted MDF fronts, Blum drawers, under-cabinet LED, push-to-open')}];
function tiersGet() { try { const t = JSON.parse(LS.get('atelia.tiers') || 'null'); if (Array.isArray(t) && t.length === 3) return t; } catch (e) {} return JSON.parse(JSON.stringify(TIERS_DEF)); }
function openTiers() {
 const base = production().total, T = tiersGet();
 const card = (t, i) => { const V = vatInfo(base * t.f); return `<div class="tier${i === 1 ? ' rec' : ''}">${i === 1 ? `<i class="trec">${WL('Recomandat', 'Recommended')}</i>` : ''}<input class="inp tn" data-tn="${i}" value="${esc(t.n)}"><b class="tp">${money(V.gross)}</b>
  <label class="pf"><span>${WL('Factor față de Standard', 'Factor vs Standard')}</span><input class="inp" type="number" step="0.05" data-tf="${i}" value="${t.f}"${i === 0 ? ' disabled' : ''}></label><textarea class="inp td" data-td="${i}" rows="4">${esc(t.d)}</textarea></div>`; };
 openModal(`${mhead(WL('💎 Ofertă în 3 variante', '💎 Three-option quote'), WL('Clientul alege nivelul de finisaj — de obicei pe cel din mijloc', 'The client picks the finish level — usually the middle one'))}
  <div class="tiers">${T.map(card).join('')}</div>
  <div class="ckbtns" style="margin-top:12px"><button class="btn gold" id="tPDF">${WL('Ofertă PDF cu 3 variante', '3-option quote PDF')}</button><button class="ckb" id="tReset">${WL('Revino la textele standard', 'Reset texts')}</button></div>
  <p style="color:var(--mut);font:400 11px/1.45 Inter,Arial;margin-top:10px">${WL('Prețul Standard e cel calculat din proiect. Plus și Premium sunt estimări cu factorul tău — modifică-le după prețurile reale ale fronturilor și feroneriei.', 'Standard is the price computed from the project. Plus and Premium are estimates using your factor — adjust them to your real front and hardware prices.')}</p>`, true);
 const save = () => { LS.set('atelia.tiers', JSON.stringify(T)); };
 $$('#modal [data-tn]').forEach(e => e.onchange = () => { T[+e.dataset.tn].n = e.value.replace(/[<>]/g, '').slice(0, 30); save(); });
 $$('#modal [data-td]').forEach(e => e.onchange = () => { T[+e.dataset.td].d = e.value.replace(/[<>]/g, '').slice(0, 240); save(); });
 $$('#modal [data-tf]').forEach(e => e.onchange = () => { T[+e.dataset.tf].f = Math.max(1, Math.min(5, +e.value || 1)); save(); openTiers(); });
 $('#tReset').onclick = () => { LS.set('atelia.tiers', ''); openTiers(); };
 $('#tPDF').onclick = () => {
  let img = null; try { if (typeof selId !== 'undefined' && selId) select(null); renderer.render(scene, camera); const c = document.createElement('canvas'); c.width = 1400; c.height = Math.round(1400 * renderer.domElement.height / renderer.domElement.width); c.getContext('2d').drawImage(renderer.domElement, 0, 0, c.width, c.height); img = {c, t: S.name}; } catch (e) {}
  const cv = document.createElement('canvas'); cv.width = 2070; cv.height = 760; const x = cv.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, cv.width, cv.height);
  T.forEach((t, i) => { const X = 20 + i * 680, w = 650, rec = i === 1; x.fillStyle = rec ? '#fbf5e8' : '#f6f6f6'; x.fillRect(X, 40, w, 690); x.strokeStyle = rec ? '#c9a55a' : '#ddd'; x.lineWidth = rec ? 6 : 2; x.strokeRect(X, 40, w, 690);
   if (rec) { x.fillStyle = '#c9a55a'; x.fillRect(X + w / 2 - 150, 18, 300, 46); x.fillStyle = '#14110b'; x.font = '700 28px Inter,Arial'; x.textAlign = 'center'; x.fillText(WL('RECOMANDAT', 'RECOMMENDED'), X + w / 2, 50); }
   x.textAlign = 'center'; x.fillStyle = '#111'; x.font = '700 46px Inter,Arial'; x.fillText(t.n, X + w / 2, 140); x.fillStyle = '#9a7a35'; x.font = '800 60px Inter,Arial'; x.fillText(money(vatInfo(base * t.f).gross), X + w / 2, 230);
   x.fillStyle = '#444'; x.font = '400 30px Inter,Arial'; x.textAlign = 'left'; let line = '', y = 310; for (const wd of t.d.split(' ')) { if (x.measureText(line + wd).width > w - 70) { x.fillText(line, X + 35, y); line = ''; y += 44; } line += wd + ' '; } x.fillText(line, X + 35, y); x.textAlign = 'left'; });
  stPDF(`${S.name}_${WL('3_variante', '3_options')}`, WL('Ofertă — ', 'Quote — ') + S.name, WL('Trei variante de finisaj, aceleași dimensiuni', 'Three finish options, same layout'), (img ? [img] : []).concat([{c: cv, t: WL('Alegeți varianta potrivită (prețuri cu TVA, dacă e cazul)', 'Choose your option')}]), [],
   [WL('Toate variantele au aceleași dimensiuni și același plan; diferă materialele fronturilor și feroneria.', 'All options share the same layout and sizes; fronts and hardware differ.'), WL('Ofertă valabilă 30 de zile. Se plătește o singură variantă.', 'Valid for 30 days. You pay for one option.')]).catch(e => toast(e.message));
 };
}
(() => { const tb = $('#top .tb'); if (!tb || $('#bTiers')) return; const b = document.createElement('button'); b.className = 'ckb rbtn'; b.id = 'bTiers'; b.title = WL('Ofertă în 3 variante', 'Three-option quote');
  b.innerHTML = '💎<span> ' + WL('3 variante', '3 options') + '</span>'; b.onclick = openTiers; const r = $('#bRender'); r ? r.after(b) : tb.appendChild(b); })();
{ const st = document.createElement('style'); st.textContent = `
.tiers{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}
.tier{position:relative;background:#151515;border:1px solid var(--line);border-radius:14px;padding:14px 12px;display:flex;flex-direction:column;gap:8px}
.tier.rec{border-color:#c9a55a;background:#1c1810;box-shadow:0 0 0 1px #c9a55a44}
.trec{position:absolute;top:-10px;left:50%;transform:translateX(-50%);background:#c9a55a;color:#14110b;font:700 10px Inter,Arial;font-style:normal;padding:3px 10px;border-radius:999px;white-space:nowrap}
.tier .tn{font:700 15px Inter,Arial;text-align:center}.tier .tp{font:800 22px Inter,Arial;color:var(--gold);text-align:center}
.tier .td{font:400 12px/1.4 Inter,Arial;resize:vertical}
@media(max-width:720px){.tiers{grid-template-columns:1fr}}`; document.head.appendChild(st); }

/* ============ Mod prezentare pentru client (tabletă / TV) ============
   Ascunde tot interfața, rotește încet proiectul, butoane mari: fronturi, vedere de om, variante. */
function presOn() {
 if (document.body.classList.contains('pres')) return;
 select(null); document.body.classList.add('pres'); controls.autoRotate = true; controls.autoRotateSpeed = .8; setCam('3d');
 const base = production().total, T = typeof tiersGet === 'function' ? tiersGet() : null, V = vatInfo(base);
 const o = document.createElement('div'); o.id = 'presBar';
 o.innerHTML = `<div class="pn"><b>${esc(S.name)}</b><small>${esc(typeof atFirm === 'function' ? atFirm() : 'Atelia Build')}</small></div>
  <div class="pbtns"><button data-p="rot" class="on">⟳ ${WL('Rotire', 'Rotate')}</button><button data-p="open">🚪 ${WL('Deschide fronturile', 'Open fronts')}</button><button data-p="eye">👁 ${WL('Ca un om în cameră', 'Eye level')}</button><button data-p="3d">🧊 3D</button><button data-p="front">▭ ${WL('Față', 'Front')}</button>${T ? `<button data-p="tiers">💎 ${WL('Variante', 'Options')}</button>` : ''}</div>
  <div class="pp">${money(V.gross)}<small>${V.payer ? WL('cu TVA', 'incl. VAT') : WL('preț estimat', 'estimate')}</small></div><button class="px" data-p="x" title="Esc">✕</button>`;
 document.body.appendChild(o);
 o.querySelectorAll('[data-p]').forEach(b => b.onclick = () => { const k = b.dataset.p;
  if (k === 'x') return presOff();
  if (k === 'rot') { controls.autoRotate = !controls.autoRotate; b.classList.toggle('on', controls.autoRotate); }
  if (k === 'open') { $('#tOpen').click(); b.classList.toggle('on'); }
  if (k === 'eye' || k === '3d' || k === 'front') { controls.autoRotate = k === '3d' && o.querySelector('[data-p="rot"]').classList.contains('on'); setCam(k); }
  if (k === 'tiers') openTiers(); });
 try { if (document.documentElement.requestFullscreen && !document.fullscreenElement) document.documentElement.requestFullscreen().catch(() => {}); } catch (e) {}
 setTimeout(() => { try { resize(); } catch (e) {} }, 60);
}
function presOff() {
 document.body.classList.remove('pres'); controls.autoRotate = false; const o = $('#presBar'); o && o.remove();
 try { if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); } catch (e) {}
 setTimeout(() => { try { resize(); } catch (e) {} }, 60);
}
document.addEventListener('keydown', e => { if (e.key === 'Escape' && document.body.classList.contains('pres') && ($('#modal') || {}).hidden !== false) presOff(); });
document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement && document.body.classList.contains('pres')) presOff(); });
(() => { const tb = $('#top .tb'); if (!tb || $('#bPres')) return; const b = document.createElement('button'); b.className = 'ckb rbtn'; b.id = 'bPres'; b.title = WL('Prezintă clientului', 'Present to client');
  b.innerHTML = '▶<span> ' + WL('Prezintă', 'Present') + '</span>'; b.onclick = presOn; const r = $('#bTiers'); r ? r.after(b) : tb.appendChild(b); })();
{ const st = document.createElement('style'); st.textContent = `
body.pres #app{grid-template-columns:1fr!important;grid-template-rows:1fr!important;grid-template-areas:"view"!important}
body.pres #top,body.pres #tools,body.pres #panel,body.pres #viewbar,body.pres #qbar,body.pres #hint,body.pres #vcb,body.pres #drawbar,body.pres #modeTag,body.pres #ctx,body.pres #radial,body.pres .rlist,body.pres #ckl,body.pres .chk-list,body.pres #onbCard{display:none!important}
#presBar{position:fixed;left:50%;bottom:18px;transform:translateX(-50%);z-index:60;display:flex;align-items:center;gap:14px;background:#0e0e0ee6;backdrop-filter:blur(10px);border:1px solid #c9a55a55;border-radius:18px;padding:10px 12px 10px 16px;max-width:calc(100vw - 24px);box-shadow:0 10px 40px #0008}
#presBar .pn{display:flex;flex-direction:column;min-width:0}#presBar .pn b{font:700 15px Inter,Arial;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:200px}#presBar .pn small{color:var(--mut);font:400 11px Inter,Arial}
#presBar .pbtns{display:flex;gap:6px;flex-wrap:wrap}#presBar button{background:#1a1a1a;border:1px solid var(--line);color:var(--txt,#eee);border-radius:12px;padding:10px 12px;font:600 13px Inter,Arial;cursor:pointer;white-space:nowrap}
#presBar button.on{border-color:#c9a55a;color:var(--gold)}#presBar .pp{display:flex;flex-direction:column;align-items:flex-end;font:800 20px Inter,Arial;color:var(--gold);white-space:nowrap}#presBar .pp small{color:var(--mut);font:400 10px Inter,Arial}
#presBar .px{padding:10px 13px}
@media(max-width:820px){#presBar{display:grid;grid-template-columns:1fr auto;left:10px;right:10px;transform:none;bottom:10px;gap:8px;padding:10px}#presBar .pn{display:none}#presBar .pbtns{grid-column:1/-1;grid-row:1;flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none}#presBar .pp{align-items:flex-start;grid-row:2}#presBar .px{grid-row:2}#presBar button{padding:9px 10px;font-size:12px}}`; document.head.appendChild(st); }
EXPORTS.push({id: 'tiers', ic: '💎', n: WL('Ofertă în 3 variante (Standard / Plus / Premium)', 'Three-option quote'), d: WL('Clientul alege nivelul de finisaj; PDF cu cele trei prețuri una lângă alta.', 'The client picks the finish level; PDF with three prices side by side.'), roles: ['mobila', 'designer', 'constructor', 'arhitect'], fn: openTiers});
EXPORTS.push({id: 'pres', ic: '▶', n: WL('Prezintă clientului (ecran curat)', 'Present to client'), d: WL('Ascunde interfața, rotește proiectul, deschide fronturile — pentru tabletă sau TV.', 'Hides the UI, rotates the project, opens the fronts — for tablet or TV.'), roles: ['mobila', 'designer', 'constructor', 'arhitect'], fn: () => { closeModal(true); presOn(); }});
{ const st = document.createElement('style'); st.textContent = `@media(max-width:720px){#bTiers,#bPres{display:none!important}}`; document.head.appendChild(st); }
