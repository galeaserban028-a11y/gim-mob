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
  if (!cap) return openRestyle();
  const opts = Object.entries(RSTYLES).map(([k, s], i) => `<button class="ckb${i ? '' : ' on'}" data-rs="${k}">${s.n()}</button>`).join('');
  openModal(`${mhead(WL('📸 Randare fotorealistă', '📸 Photoreal render'), WL('Transformăm 3D-ul într-o imagine ca o fotografie, pentru client', 'Turn the 3D view into a photo-like image for your client'))}
  <div class="rgrid2"><div><div class="rlab">${WL('Acum (3D)', 'Now (3D)')}</div><img class="rimg" src="${cap.url}" alt=""></div>
  <div><div class="rlab">${WL('Randare', 'Render')}</div><div class="rres" id="rRes"><span>${WL('Alege stilul și apasă „Randează”', 'Pick a style and press “Render”')}</span></div></div></div>
  <div class="rrow">${opts}</div>
  <label class="pf"><span>${WL('Detalii în plus (opțional)', 'Extra details (optional)')}</span><input class="inp" id="rExtra" maxlength="160" placeholder="${WL('ex: parchet deschis, plante, vedere spre grădină', 'e.g. light parquet, plants, garden view')}"></label>
  <div class="ckbtns" style="margin-top:10px"><button class="btn gold" id="rGo">${WL('Randează', 'Render')}</button><button class="ckb" id="rDl" disabled>${WL('Descarcă JPG', 'Download JPG')}</button><button class="ckb" id="rPhoto">🏠 ${WL('Am o poză a camerei', 'I have a room photo')}</button></div>
  <p class="rnote">${WL('Imaginea e generată de AI și e orientativă: poate schimba mici detalii. Cotele și prețul rămân cele din proiect. Durează 10–30 de secunde.', 'The image is AI-generated and indicative: small details may change. Dimensions and price stay those of the project. Takes 10–30 seconds.')}</p>`, true);
  let style = 'zi';
  $('#rPhoto').onclick = openRestyle;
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

/* ---------- AI pe poza camerei reale: „cum ar arăta în stilul X” ---------- */
const PSTYLES = {
  modern: ['Modern', 'modern contemporary interior, clean lines, neutral palette'],
  scandi: ['Scandinav', 'scandinavian interior, light oak wood, white walls, cozy textiles'],
  japandi: ['Japandi', 'japandi interior, natural wood, minimal, calm earthy tones'],
  clasic: ['Clasic elegant', 'classic elegant interior, mouldings, warm tones, refined furniture'],
  industrial: ['Industrial', 'industrial loft interior, dark metal, brick, leather, warm wood'],
  lux: ['Lux', 'luxury interior, marble, brass details, velvet, designer lighting']
};
function rReadPhoto(file) {
  return new Promise((ok, bad) => {
    if (!file || !/^image\//.test(file.type)) return bad(new Error(WL('Alege o poză (JPG sau PNG).', 'Pick a photo (JPG or PNG).')));
    const fr = new FileReader(); fr.onerror = () => bad(new Error('read'));
    fr.onload = async () => { try {
      const img = new Image(); img.src = fr.result; await img.decode();
      const k = Math.min(1, 1024 / Math.max(img.naturalWidth, img.naturalHeight));
      const w = Math.max(16, Math.round(img.naturalWidth * k / 16) * 16), h = Math.max(16, Math.round(img.naturalHeight * k / 16) * 16);
      const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(img, 0, 0, w, h);
      ok({url: c.toDataURL('image/jpeg', 0.88), w: Math.min(w, 1024), h: Math.min(h, 1024)});
    } catch (e) { bad(new Error(WL('Poza nu poate fi citită.', 'Could not read the photo.'))); } };
    fr.readAsDataURL(file);
  });
}
function openRestyle() {
  if (!/^https?:\/\/./.test(RENDER_URL)) return toast(WL('Funcția AI nu e configurată.', 'AI is not configured.'));
  const opts = Object.entries(PSTYLES).map(([k, s], i) => `<button class="ckb${i ? '' : ' on'}" data-ps="${k}">${s[0]}</button>`).join('');
  openModal(`${mhead(WL('🏠 Poza camerei → alt stil', '🏠 Room photo → new style'), WL('Pozezi camera clientului și vezi pe loc cum ar arăta amenajată', 'Snap the client\'s room and see it redesigned instantly'))}
  <div class="rgrid2"><div><div class="rlab">${WL('Poza reală', 'Real photo')}</div><input type="file" id="pFile" accept="image/*" hidden><label class="rres rdrop" id="pIn" for="pFile"><span>📷 ${WL('Atinge ca să faci sau să alegi o poză', 'Tap to take or choose a photo')}</span></label></div>
  <div><div class="rlab">${WL('Propunere AI', 'AI proposal')}</div><div class="rres" id="pRes"><span>${WL('Alege stilul și apasă „Generează”', 'Pick a style and press “Generate”')}</span></div></div></div>
  <div class="rrow">${opts}</div>
  <label class="pf"><span>${WL('Ce vrea clientul (opțional)', 'What the client wants (optional)')}</span><input class="inp" id="pExtra" maxlength="160" placeholder="${WL('ex: bucătărie albă mată, blat lemn, fără corpuri sus', 'e.g. matte white kitchen, wood worktop')}"></label>
  <div class="ckbtns" style="margin-top:10px"><button class="btn gold" id="pGo" disabled>${WL('Generează', 'Generate')}</button><button class="ckb" id="pDl" disabled>${WL('Descarcă JPG', 'Download JPG')}</button></div>
  <p class="rnote">${WL('Propunerea e o imagine de inspirație generată de AI, nu un proiect cotat. Pentru proiectul exact, desenează camera în studio. Poza nu se păstrează pe server.', 'This is an AI inspiration image, not a measured project. For the exact project, draw the room in the studio. The photo is not kept on the server.')}</p>`, true);
  let style = 'modern', photo = null, out = null;
  $$('#modal [data-ps]').forEach(b => b.onclick = () => { style = b.dataset.ps; $$('#modal [data-ps]').forEach(x => x.classList.toggle('on', x === b)); });
  $('#pFile').onchange = async e => {
    try { photo = await rReadPhoto(e.target.files[0]); $('#pIn').innerHTML = `<img class="rimg" src="${photo.url}" alt="">`; $('#pGo').disabled = false; } catch (x) { toast(x.message); }
  };
  $('#pDl').onclick = () => { if (!out) return; const a = document.createElement('a'); a.href = out; a.download = `Atelia_propunere_${style}.jpg`; a.click(); };
  $('#pGo').onclick = async () => {
    if (!photo) return; const go = $('#pGo'), res = $('#pRes'); go.disabled = true; go.textContent = WL('Se generează…', 'Generating…');
    res.innerHTML = `<span class="rspin"></span><span>${WL('AI-ul amenajează camera…', 'The AI is redesigning the room…')}</span>`;
    try {
      const prompt = `Redesign this real room photo as a ${PSTYLES[style][1]}. Keep the same room: same walls, windows, doors, ceiling height and camera perspective. Photorealistic interior photography, realistic materials and lighting, 4k.`;
      const r = await fetch(RENDER_URL, {method: 'POST', headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({image: photo.url, w: photo.w, h: photo.h, prompt, extra: cleanTxt($('#pExtra').value || '', 160)})});
      const j = await r.json().catch(() => ({}));
      if (!r.ok || !j.image) throw new Error(/Descriere invalid/.test(j.error || '') ? WL('Funcția AI se activează în curând pe server.', 'AI is being enabled on the server.') : (j.error || WL('Nu a reușit.', 'Failed.')));
      out = await rStamp(j.image); res.innerHTML = `<img class="rimg" src="${out}" alt="">`; $('#pDl').disabled = false;
    } catch (e) { res.innerHTML = `<span>⚠️ ${esc(e.message || String(e))}</span>`; }
    finally { go.disabled = false; go.textContent = WL('Generează din nou', 'Generate again'); }
  };
}

/* butoane: bara de sus a studioului de mobilă + bara fiecărui studio */
(() => { const tb = $('#top .tb'); if (!tb) return;
  const b = document.createElement('button'); b.className = 'ckb rbtn'; b.id = 'bRender'; b.title = WL('Randare fotorealistă AI', 'AI photoreal render');
  b.innerHTML = '📸<span> ' + WL('Randare', 'Render') + '</span>'; b.onclick = openRender;
  const pb = $('#bPlans'); tb.insertBefore(b, pb ? pb.nextSibling : tb.firstChild); })();
if (typeof stTop === 'function') { const _st2 = stTop; stTop = function (t, n, acts, tot) { return _st2(t, n, `<button class="ckb rbtn" data-render title="${WL('Randare fotorealistă AI', 'AI photoreal render')}">📸<span> ${WL('Randare', 'Render')}</span></button>` + acts, tot); }; }
document.addEventListener('click', e => { const t = e.target.closest && e.target.closest('[data-render]'); if (t) openRender(); });
/* deschidere directă (fără proiect 3D) */
function openRenderOrPhoto() { if (rCapture()) openRender(); else openRestyle(); }

{ const st = document.createElement('style'); st.textContent = `
.rbtn{margin-right:6px;flex:0 0 auto;white-space:nowrap}
.rgrid2{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:6px 0 10px}
.rlab{font:600 11px Inter,Arial;color:var(--mut);margin-bottom:4px;text-transform:uppercase;letter-spacing:.06em}
.rimg{width:100%;border-radius:10px;display:block;border:1px solid var(--line)}
.rres{aspect-ratio:4/3;border:1px dashed var(--line);border-radius:10px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;color:var(--mut);font:500 12px Inter,Arial;text-align:center;padding:10px;overflow:hidden}
.rres .rimg{border:0}
.rdrop{cursor:pointer;border-color:#5a4a28;color:var(--gold)}
.rrow{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:8px}
.rnote{color:var(--mut);font:400 11px/1.45 Inter,Arial;margin:10px 0 0}
.rspin{width:28px;height:28px;border-radius:50%;border:3px solid #3a3226;border-top-color:var(--gold);animation:rsp 1s linear infinite}
@keyframes rsp{to{transform:rotate(360deg)}}
@media(max-width:720px){.rgrid2{grid-template-columns:1fr}.rbtn span{display:none}}`;
  document.head.appendChild(st); }
