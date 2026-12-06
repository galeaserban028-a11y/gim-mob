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
