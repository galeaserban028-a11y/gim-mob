/* ================= Randare fotorealistă AI =================
   Ia imaginea 3D din studioul deschis (mobilă, interior, arhitectură, exterior…) și o trimite la serverul nostru AI
   (Cloudflare Workers AI · FLUX.2). Primești înapoi o imagine care arată ca o fotografie, cu același proiect.
   Imaginea e „orientativă”: AI-ul poate schimba mici detalii, de aceea o marcăm ca atare. */
const RENDER_URL = (((window.ATELIA_CONFIG || {}).aiUrl || '').trim().replace(/\/+$/, '')) + '/render';
const RSTYLES = {
  zi: {n: () => WL('Lumină de zi', 'Daylight'), p: 'bright natural daylight through windows, soft shadows'},
  seara: {n: () => WL('Seară caldă', 'Warm evening'), p: 'warm evening atmosphere, warm interior lamps turned on, cozy light'},
  studio: {n: () => WL('Catalog / studio', 'Catalog / studio'), p: 'clean catalog photo, even soft studio lighting, neutral tones'},
  lux: {n: () => WL('Revistă de design', 'Design magazine'), p: 'luxury architectural digest editorial photo, dramatic but realistic lighting'}
};
let rLast = null; // {src, dst, name}

/* captura 3D: studioul deschis sau studioul de mobilă */
function rCapture() {
  const app = $('#stApp');
  let cv = null;
  if (app && !app.hidden) {
    cv = [...app.querySelectorAll('canvas.stgl')].filter(c => c.offsetWidth > 50 && c.offsetHeight > 50).sort((a, b) => b.offsetWidth * b.offsetHeight - a.offsetWidth * a.offsetHeight)[0] || null;
  } else if (typeof renderer !== 'undefined') {
    try { if (typeof selId !== 'undefined' && selId && typeof select === 'function') select(null); renderer.render(scene, camera); } catch (e) {}
    cv = renderer.domElement;
  }
  if (!cv || !cv.width) return null;
  const k = Math.min(1, 1024 / Math.max(cv.width, cv.height));
  const w = Math.max(16, Math.round(cv.width * k / 16) * 16), h = Math.max(16, Math.round(cv.height * k / 16) * 16);
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d'); g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h); g.drawImage(cv, 0, 0, w, h);
  return {url: c.toDataURL('image/jpeg', 0.9), w, h};
}

function rKind() {
  const st = $('#stApp') && !$('#stApp').hidden ? ($('#stApp').dataset.st || '') : 'mob';
  return {mob: 'custom furniture / kitchen interior', int: 'furnished interior room', arh: 'architectural apartment / house interior',
    ext: 'outdoor terrace, deck and garden', com: 'commercial interior', ren: 'renovated room'}[st] || 'interior';
}

function rPrompt(style, extra) {
  return `Turn this 3D render into a photorealistic photograph of the same ${rKind()}. ` +
    `Keep EXACTLY the same layout, camera angle, proportions, furniture positions, colors and materials. Do not add or remove furniture. ` +
    `Realistic wood grain, realistic textures, physically correct light, ${RSTYLES[style].p}, high-end real estate photography, sharp, 4k.` +
    (extra ? ' ' + extra : '');
}

/* imaginea finală cu eticheta „Randare AI · orientativă” */
async function rStamp(b64) {
  const img = new Image(); img.src = b64.startsWith('data:') ? b64 : 'data:image/jpeg;base64,' + b64;
  await img.decode();
  const c = document.createElement('canvas'); c.width = img.naturalWidth; c.height = img.naturalHeight;
  const g = c.getContext('2d'); g.drawImage(img, 0, 0);
  const s = Math.max(12, Math.round(c.width / 70));
  g.font = `600 ${s}px Inter,Arial`; const t = WL('Randare AI · imagine orientativă · Atelia Build', 'AI render · indicative image · Atelia Build');
  const tw = g.measureText(t).width; g.fillStyle = 'rgba(0,0,0,.55)'; g.fillRect(c.width - tw - s * 1.6, c.height - s * 2.1, tw + s * 1.2, s * 1.6);
  g.fillStyle = '#f0d9a0'; g.fillText(t, c.width - tw - s, c.height - s * 0.9);
  return c.toDataURL('image/jpeg', 0.92);
}

function openRender() {
  if (!/^https?:\/\/./.test(RENDER_URL)) return toast(WL('Randarea AI nu e configurată.', 'AI render is not configured.'));
  const cap = rCapture();
  if (!cap) return toast(WL('Deschide un proiect 3D ca să-l randezi.', 'Open a 3D project to render it.'));
  const opts = Object.entries(RSTYLES).map(([k, s], i) => `<button class="ckb${i ? '' : ' on'}" data-rs="${k}">${s.n()}</button>`).join('');
  openModal(`${mhead(WL('📸 Randare fotorealistă', '📸 Photoreal render'), WL('Transformăm 3D-ul într-o imagine ca o fotografie, pentru client', 'Turn the 3D view into a photo-like image for your client'))}
  <div class="rgrid2"><div><div class="rlab">${WL('Acum (3D)', 'Now (3D)')}</div><img class="rimg" src="${cap.url}" alt=""></div>
  <div><div class="rlab">${WL('Randare', 'Render')}</div><div class="rres" id="rRes"><span>${WL('Alege stilul și apasă „Randează”', 'Pick a style and press “Render”')}</span></div></div></div>
  <div class="rrow">${opts}</div>
  <label class="pf"><span>${WL('Detalii în plus (opțional)', 'Extra details (optional)')}</span><input class="inp" id="rExtra" maxlength="160" placeholder="${WL('ex: parchet deschis, plante, vedere spre grădină', 'e.g. light parquet, plants, garden view')}"></label>
  <div class="ckbtns" style="margin-top:10px"><button class="btn gold" id="rGo">${WL('Randează', 'Render')}</button><button class="ckb" id="rDl" disabled>${WL('Descarcă JPG', 'Download JPG')}</button></div>
  <p class="rnote">${WL('Imaginea e generată de AI și e orientativă: poate schimba mici detalii. Cotele și prețul rămân cele din proiect. Durează 10–30 de secunde.', 'The image is AI-generated and indicative: small details may change. Dimensions and price stay those of the project. Takes 10–30 seconds.')}</p>`, true);
  let style = 'zi';
  $$('#modal [data-rs]').forEach(b => b.onclick = () => { style = b.dataset.rs; $$('#modal [data-rs]').forEach(x => x.classList.toggle('on', x === b)); });
  $('#rDl').onclick = () => { if (!rLast) return; const a = document.createElement('a'); a.href = rLast.dst; a.download = `Atelia_randare_${(typeof S !== 'undefined' && S.name) ? String(S.name).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^\w-]+/g, '_').slice(0, 40) : 'proiect'}.jpg`; a.click(); };
  $('#rGo').onclick = async () => {
    const go = $('#rGo'), res = $('#rRes'); go.disabled = true; go.textContent = WL('Se randează…', 'Rendering…');
    res.innerHTML = `<span class="rspin"></span><span>${WL('AI-ul lucrează la imagine…', 'The AI is working on the image…')}</span>`;
    try {
      const extra = cleanTxt($('#rExtra').value || '', 160);
      const r = await fetch(RENDER_URL, {method: 'POST', headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({image: cap.url, w: cap.w, h: cap.h, prompt: rPrompt(style, ''), extra})});
      const j = await r.json().catch(() => ({}));
      if (!r.ok || !j.image) throw new Error(/Descriere invalid/.test(j.error || '') ? WL('Randarea AI se activează în curând pe server.', 'AI render is being enabled on the server.') : (j.error || WL('Randarea nu a reușit.', 'Render failed.')));
      const dst = await rStamp(j.image);
      rLast = {src: cap.url, dst};
      res.innerHTML = `<img class="rimg" src="${dst}" alt="">`; $('#rDl').disabled = false;
      typeof onbMark === 'function' && onbMark('export');
    } catch (e) {
      res.innerHTML = `<span>⚠️ ${esc(e.message || String(e))}</span>`;
    } finally { go.disabled = false; go.textContent = WL('Randează din nou', 'Render again'); }
  };
}

/* butoane: bara de sus a studioului de mobilă + bara fiecărui studio */
(() => { const tb = $('#top .tb'); if (!tb) return;
  const b = document.createElement('button'); b.className = 'ckb rbtn'; b.id = 'bRender'; b.title = WL('Randare fotorealistă AI', 'AI photoreal render');
  b.innerHTML = '📸<span> ' + WL('Randare', 'Render') + '</span>'; b.onclick = openRender;
  const pb = $('#bPlans'); tb.insertBefore(b, pb ? pb.nextSibling : tb.firstChild); })();
if (typeof stTop === 'function') { const _st2 = stTop; stTop = function (t, n, acts, tot) { return _st2(t, n, `<button class="ckb rbtn" data-render title="${WL('Randare fotorealistă AI', 'AI photoreal render')}">📸<span> ${WL('Randare', 'Render')}</span></button>` + acts, tot); }; }
document.addEventListener('click', e => { const t = e.target.closest && e.target.closest('[data-render]'); if (t) openRender(); });

{ const st = document.createElement('style'); st.textContent = `
.rbtn{margin-right:6px;flex:0 0 auto;white-space:nowrap}
.rgrid2{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:6px 0 10px}
.rlab{font:600 11px Inter,Arial;color:var(--mut);margin-bottom:4px;text-transform:uppercase;letter-spacing:.06em}
.rimg{width:100%;border-radius:10px;display:block;border:1px solid var(--line)}
.rres{aspect-ratio:4/3;border:1px dashed var(--line);border-radius:10px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;color:var(--mut);font:500 12px Inter,Arial;text-align:center;padding:10px;overflow:hidden}
.rres .rimg{border:0}
.rrow{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:8px}
.rnote{color:var(--mut);font:400 11px/1.45 Inter,Arial;margin:10px 0 0}
.rspin{width:28px;height:28px;border-radius:50%;border:3px solid #3a3226;border-top-color:var(--gold);animation:rsp 1s linear infinite}
@keyframes rsp{to{transform:rotate(360deg)}}
@media(max-width:720px){.rgrid2{grid-template-columns:1fr}.rbtn span{display:none}}`;
  document.head.appendChild(st); }
