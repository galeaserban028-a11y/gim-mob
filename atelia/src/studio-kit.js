/* ================== STUDIOURI DE DOMENIU — piese comune (Atelia) ==================
   Fiecare domeniu (interior, arhitectură, renovări, exterior, comercial, metal) are studioul lui,
   pe ecran complet, cu aceeași bară de sus: Domenii · nume proiect · acțiuni · total. */
const ST = {reg: {}, cur: null, conv: []};
const DEF_F = () => (typeof defaultsFactor === 'function' ? defaultsFactor() : 1);
const r2 = v => Math.round((+v || 0) * 100) / 100;
const fmtN = (v, d = 2) => (+v || 0).toLocaleString(LANG === 'en' ? 'en-GB' : 'ro-RO', {maximumFractionDigits: d, minimumFractionDigits: 0});
const stClamp = (v, a, b) => Math.min(b, Math.max(a, +v || 0));
const cleanTxt = (v, n = 60) => String(v || '').replace(/[<>]/g, '').slice(0, n);
function stLoad(key, def) { let v = null; try { v = JSON.parse(LS.get(key) || 'null'); } catch (e) { v = null; } return v && typeof v === 'object' ? Object.assign(def(), v) : def(); }
function stSave(key, v) { LS.set(key, JSON.stringify(v)); }
/* înregistrare domeniu: {ic,n,d,open,convert(factor)} */
function stRegister(id, def) {
 ST.reg[id] = def; if (def.convert) ST.conv.push(def.convert);
 let d = DOMAINS.find(x => x.id === id);
 if (!d) { d = {id, ic: def.ic, n: def.n, d: def.d}; const at = DOMAINS.findIndex(x => x.id === def.after); DOMAINS.splice(at >= 0 ? at + 1 : DOMAINS.length, 0, d); }
 d.on = 1; if (def.n) d.n = def.n; if (def.d) d.d = def.d;
}
function stApp() { let ov = $('#stApp'); if (!ov) { ov = document.createElement('div'); ov.id = 'stApp'; ov.hidden = true; document.body.appendChild(ov); } return ov; }
function stOpen(id) {
 const def = ST.reg[id]; if (!def) return;
 closeModal(true); const w = $('#winApp'); if (w) w.hidden = true;
 if (ST.cur && ST.cur !== id && ST.reg[ST.cur].close) ST.reg[ST.cur].close();
 ST.cur = id; LS.set('atelia.domain', id); LS.set('atelia.welcome', '1');
 const ov = stApp(); ov.hidden = false; ov.dataset.st = id; def.open(ov); stChip();
}
function stClose() { const ov = $('#stApp'); if (ov) ov.hidden = true; if (ST.cur && ST.reg[ST.cur].close) ST.reg[ST.cur].close(); ST.cur = null; }
/* bara de sus comună */
function stTop(title, name, acts, total) {
 return `<div class="sttop"><button class="ckb" data-stdom title="${WL('Schimbă domeniul', 'Switch domain')}">☰ ${WL('Domenii', 'Domains')}</button>
 <span class="stttl">${title}</span><input class="inp" data-stname value="${esc(name)}" aria-label="${WL('Numele proiectului', 'Project name')}">
 <div class="stacts">${acts}</div>${total != null ? `<div class="sttot">${WL('Total', 'Total')}: <b>${total}</b></div>` : ''}</div>`;
}
function stBindTop(ov, onName) {
 const b = ov.querySelector('[data-stdom]'); if (b) b.onclick = () => openDomains();
 const n = ov.querySelector('[data-stname]'); if (n) n.onchange = e => onName(cleanTxt(e.target.value, 80));
}
/* câmpuri */
const stNum = (k, l, v, extra = '') => `<label class="pf"><span>${l}</span><input class="inp" type="number" inputmode="decimal" step="any" data-f="${k}" value="${v}" ${extra}></label>`;
const stTxt = (k, l, v) => `<label class="pf"><span>${l}</span><input class="inp" data-f="${k}" value="${esc(v || '')}"></label>`;
const stSel = (k, l, v, opts) => `<label class="pf"><span>${l}</span><select class="inp" data-f="${k}">${Object.entries(opts).map(([o, t]) => `<option value="${o}"${String(v) === o ? ' selected' : ''}>${esc(Array.isArray(t) ? t[0] : (t && t.n) || t)}</option>`).join('')}</select></label>`;
const stChk = (k, l, v) => `<label class="chk"><input type="checkbox" data-f="${k}"${v ? ' checked' : ''}><span>${l}</span></label>`;
function stBindFields(root, obj, after, nums) {
 root.querySelectorAll('[data-f]').forEach(e => e.onchange = () => {
  const k = e.dataset.f; let v;
  if (e.type === 'checkbox') v = e.checked;
  else if (e.type === 'number' || (nums && nums.includes(k))) v = Math.max(0, +String(e.value).replace(',', '.') || 0);
  else v = cleanTxt(e.value);
  obj[k] = v; after(k, v);
 });
}
/* tabel materiale: rows [{g, n, q, u, pu}] → HTML */
function stRowsTotal(rows) { return rows.reduce((a, r) => a + (r.pu || 0) * (r.q || 0), 0); }
function stTable(rows, edit) {
 let g = null, h = '';
 rows.forEach((r, i) => { if (r.g !== g) { g = r.g; h += `<tr class="stg"><td colspan="5">${esc(g || '')}</td></tr>`; }
  h += `<tr><td>${esc(r.n)}${r.note ? `<small>${esc(r.note)}</small>` : ''}</td><td class="num">${fmtN(r.q)}</td><td>${esc(r.u)}</td><td class="num">${edit && r.pk ? `<input class="inp stp" type="number" step="any" data-pk="${r.pk}" value="${r2(r.pu)}">` : money(r.pu)}</td><td class="num">${money((r.pu || 0) * (r.q || 0))}</td></tr>`; });
 const t = stRowsTotal(rows), V = vatInfo(t);
 return `<table class="sttab"><thead><tr><th>${WL('Material / lucrare', 'Item')}</th><th class="num">${WL('Cant.', 'Qty')}</th><th>${WL('U.M.', 'Unit')}</th><th class="num">${WL('Preț unitar', 'Unit price')}</th><th class="num">${WL('Valoare', 'Amount')}</th></tr></thead><tbody>${h}</tbody>
 <tfoot><tr><td colspan="4">${WL('Total fără TVA', 'Total excl. VAT')}</td><td class="num">${money(t)}</td></tr>${V.payer ? `<tr><td colspan="4">TVA ${VAT_RATE}%</td><td class="num">${money(V.vat)}</td></tr><tr><td colspan="4"><b>${WL('Total cu TVA', 'Total incl. VAT')}</b></td><td class="num"><b>${money(V.gross)}</b></td></tr>` : ''}</tfoot></table>`;
}
function stBindPrices(root, prices, after) {
 root.querySelectorAll('[data-pk]').forEach(e => e.onchange = () => { prices[e.dataset.pk] = Math.max(0, +String(e.value).replace(',', '.') || 0); after(); });
}
async function stCSV(file, rows) {
 const sep = ';', q = s => '"' + String(s == null ? '' : s).replace(/"/g, '""') + '"';
 const lines = [[WL('Grupă', 'Group'), WL('Material / lucrare', 'Item'), WL('Cantitate', 'Quantity'), WL('U.M.', 'Unit'), WL('Preț unitar', 'Unit price') + ' ' + CUR(), WL('Valoare', 'Amount') + ' ' + CUR(), WL('Observații', 'Notes')].map(q).join(sep)];
 const dn = v => { const t = String(r2(v)); return LANG === 'en' ? t : t.replace('.', ','); };
 rows.forEach(r => lines.push([r.g, r.n, dn(r.q), r.u, dn(r.pu), dn(r.pu * r.q), r.note || ''].map(q).join(sep)));
 await saveFile(file, '﻿' + lines.join('\r\n'));
}
/* PDF: copertă cu imagini + tabel; images = [{c:canvas, t:'titlu'}] */
async function stPDF(file, title, sub, images, rows, notes) {
 const pages = [], firm = typeof atFirm === 'function' ? atFirm() : 'Atelia Build', contact = typeof atContact === 'function' ? atContact() : '';
 let pg = newPage(false), x = pg.x, m = pg.mm, W = pg.c.width, y;
 const head = () => { x.fillStyle = '#111'; let fs = 7; do { x.font = `700 ${m(fs)}px Inter,Arial`; fs -= .3; } while (x.measureText(title).width > W - m(70) && fs > 4); x.fillText(title, m(15), m(22)); x.font = `400 ${m(3.4)}px Inter,Arial`; x.fillStyle = '#666';
  x.fillText(sub, m(15), m(29)); x.fillText(`${firm}${contact ? ' · ' + contact : ''}`.slice(0, 120), m(15), m(34.5)); x.fillText(new Date().toLocaleDateString(LANG === 'en' ? 'en-GB' : 'ro-RO'), W - m(45), m(22));
  x.strokeStyle = '#c9a55a'; x.lineWidth = m(.6); x.beginPath(); x.moveTo(m(15), m(38)); x.lineTo(W - m(15), m(38)); x.stroke(); return m(46); };
 y = head();
 for (const im of images || []) {
  const maxW = W - m(30), maxH = m(96), k = Math.min(maxW / im.c.width, maxH / im.c.height), iw = im.c.width * k, ih = im.c.height * k;
  if (y + ih + m(12) > pg.c.height - m(20)) { pages.push(pg); pg = newPage(false); x = pg.x; y = head(); }
  if (im.t) { x.fillStyle = '#333'; x.font = `600 ${m(3.6)}px Inter,Arial`; x.fillText(im.t, m(15), y); y += m(3); }
  x.drawImage(im.c, m(15) + (maxW - iw) / 2, y, iw, ih); x.strokeStyle = '#ddd'; x.lineWidth = 1; x.strokeRect(m(15) + (maxW - iw) / 2, y, iw, ih); y += ih + m(9);
 }
 if (rows && rows.length) {
  const cols = [m(15), m(112), m(132), m(150), m(173)], rowH = m(6.2);
  const th = () => { x.fillStyle = '#f1ece1'; x.fillRect(m(15), y - m(4.4), W - m(30), m(6.4)); x.fillStyle = '#333'; x.font = `600 ${m(3.1)}px Inter,Arial`;
   [WL('Material / lucrare', 'Item'), WL('Cant.', 'Qty'), WL('U.M.', 'Unit'), WL('Preț unitar', 'Unit price'), WL('Valoare', 'Amount')].forEach((t, i) => x.fillText(t, cols[i] + m(1), y)); y += rowH; };
  if (y > pg.c.height - m(60)) { pages.push(pg); pg = newPage(false); x = pg.x; y = head(); }
  th(); let g = null;
  for (const r of rows) {
   if (y > pg.c.height - m(30)) { pages.push(pg); pg = newPage(false); x = pg.x; y = head(); th(); }
   if (r.g !== g) { g = r.g; x.fillStyle = '#8a6d2f'; x.font = `700 ${m(3.1)}px Inter,Arial`; x.fillText(String(g || ''), m(16), y); y += rowH; }
   x.fillStyle = '#222'; x.font = `400 ${m(3)}px Inter,Arial`;
   let n = String(r.n); while (x.measureText(n).width > m(95) && n.length > 4) n = n.slice(0, -2); if (n !== String(r.n)) n += '…';
   x.fillText(n, cols[0] + m(1), y); x.fillText(fmtN(r.q), cols[1] + m(1), y); x.fillText(String(r.u), cols[2] + m(1), y); x.fillText(money(r.pu), cols[3] + m(1), y); x.fillText(money(r.pu * r.q), cols[4] + m(1), y);
   x.strokeStyle = '#eee'; x.beginPath(); x.moveTo(m(15), y + m(2)); x.lineTo(W - m(15), y + m(2)); x.stroke(); y += rowH;
  }
  const t = stRowsTotal(rows), V = vatInfo(t); y += m(2); x.font = `700 ${m(3.6)}px Inter,Arial`; x.fillStyle = '#111';
  x.fillText(`${WL('Total fără TVA', 'Total excl. VAT')}: ${money(t)}`, m(110), y); y += m(6);
  if (V.payer) { x.font = `400 ${m(3.3)}px Inter,Arial`; x.fillText(`TVA ${VAT_RATE}%: ${money(V.vat)}`, m(110), y); y += m(6); x.font = `700 ${m(3.8)}px Inter,Arial`; x.fillText(`${WL('Total cu TVA', 'Total incl. VAT')}: ${money(V.gross)}`, m(110), y); y += m(6); }
 }
 const N = (notes || []).concat([WL('Cantitățile sunt estimative și se confirmă prin măsurători la fața locului. Verificarea tehnică, normele locale și execuția rămân în responsabilitatea profesionistului care folosește documentul.', 'Quantities are estimates and must be confirmed by on-site measurement. Technical checks, local regulations and execution remain the responsibility of the professional using this document.')]);
 x.font = `400 ${m(2.8)}px Inter,Arial`; x.fillStyle = '#777'; y = Math.max(y + m(6), pg.c.height - m(14) - N.length * m(8));
 for (const t of N) { const words = String(t).split(' '); let line = ''; for (const w of words) { if (x.measureText(line + w).width > W - m(30)) { x.fillText(line, m(15), y); y += m(3.8); line = ''; } line += w + ' '; } x.fillText(line, m(15), y); y += m(4.4); }
 pages.push(pg);
 const safe = String(file).normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^\w-]+/g, '_');
 await pagesToPDF(pages, `Atelia_${safe}.pdf`);
}
/* mini-vizualizator 3D (randare la cerere) */
function stViewer(host) {
 const r = new THREE.WebGLRenderer({antialias: true, preserveDrawingBuffer: true});
 r.setPixelRatio(Math.min(2, devicePixelRatio || 1)); r.outputColorSpace = THREE.SRGBColorSpace; r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.05;
 r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
 host.appendChild(r.domElement); r.domElement.className = 'stgl';
 const scene = new THREE.Scene(); scene.background = new THREE.Color('#15171a');
 const cam = new THREE.PerspectiveCamera(45, 1, 0.05, 200);
 const ctl = new OrbitControls(cam, r.domElement); ctl.enableDamping = false; ctl.maxPolarAngle = Math.PI * 0.495;
 scene.add(new THREE.HemisphereLight(0xffffff, 0x8a7f70, 1.15));
 const sun = new THREE.DirectionalLight(0xfff4e2, 1.6); sun.position.set(6, 10, 7); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
 Object.assign(sun.shadow.camera, {left: -12, right: 12, top: 12, bottom: -12, near: 0.5, far: 40}); scene.add(sun);
 const group = new THREE.Group(); scene.add(group);
 let raf = 0, onFrame = null;
 const draw = () => { raf = 0; if (onFrame) onFrame(cam); r.render(scene, cam); };
 const req = () => { if (!raf) raf = requestAnimationFrame(draw); };
 ctl.addEventListener('change', req);
 const fit = () => { const w = host.clientWidth || 600, h = host.clientHeight || 400; r.setSize(w, h, false); r.domElement.style.width = '100%'; r.domElement.style.height = '100%'; cam.aspect = w / h; cam.updateProjectionMatrix(); req(); };
 const ro = new ResizeObserver(fit); ro.observe(host); fit();
 return {scene, group, cam, ctl, req, set onFrame(f) { onFrame = f; },
  clear() { group.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) [].concat(o.material).forEach(mm => { if (mm.map) mm.map.dispose(); mm.dispose(); }); }); group.clear(); },
  frame(cx, cy, cz, dist) { ctl.target.set(cx, cy, cz); cam.position.set(cx + dist * 0.75, cy + dist * 0.62, cz + dist * 0.95); ctl.update(); req(); },
  snap(w = 1400, h = 900) { const ow = host.clientWidth, oh = host.clientHeight; r.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); if (onFrame) onFrame(cam); r.render(scene, cam);
   const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(r.domElement, 0, 0); r.setSize(ow, oh, false); cam.aspect = ow / oh; cam.updateProjectionMatrix(); req(); return c; },
  dispose() { ro.disconnect(); this.clear(); ctl.dispose(); r.dispose(); r.forceContextLoss && r.forceContextLoss(); r.domElement.remove(); }};
}
/* canvas 2D la dimensiunea reală a ecranului (clar pe telefon) */
function stFit2D(cv, draw) {
 const host = cv.parentElement, fit = () => { const d = Math.min(2, devicePixelRatio || 1), w = host.clientWidth || 600, h = host.clientHeight || 400; cv._dpr = d; cv.width = Math.round(w * d); cv.height = Math.round(h * d); cv.style.width = w + 'px'; cv.style.height = h + 'px'; draw(); };
 const ro = new ResizeObserver(fit); ro.observe(host); cv._ro = ro; fit();
}
/* atingere scurtă în 3D → selectează obiectul cu userData.iid */
function stPick(V, cb) {
 const el = V.ctl.domElement; let p0 = null;
 el.addEventListener('pointerdown', e => { p0 = [e.clientX, e.clientY]; });
 el.addEventListener('pointerup', e => { if (!p0 || Math.hypot(e.clientX - p0[0], e.clientY - p0[1]) > 6) return; const r = el.getBoundingClientRect();
  const ray = new THREE.Raycaster(); ray.setFromCamera(new THREE.Vector2((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1), V.cam);
  const hits = ray.intersectObjects(V.group.children, true).filter(h => { let o = h.object; while (o && o.visible) o = o.parent; return !o; });
  for (const h of hits) { let o = h.object; while (o && !o.userData.iid) o = o.parent; if (o) return cb(o.userData.iid); } cb(null); });
}
const stMat = (col, o = {}) => new THREE.MeshStandardMaterial(Object.assign({color: new THREE.Color(col), roughness: 0.72, metalness: 0}, o));
function stBox(g, w, h, d, x, y, z, mat, ry = 0) { const m = new THREE.Mesh(new THREE.BoxGeometry(Math.max(w, .001), Math.max(h, .001), Math.max(d, .001)), mat); m.position.set(x, y, z); m.rotation.y = ry; m.castShadow = m.receiveShadow = true; g.add(m); return m; }
function stCyl(g, rt, rb, h, x, y, z, mat, seg = 20) { const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; g.add(m); return m; }
/* textură procedurală */
function stTex(kind, base) {
 const c = document.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d'); x.fillStyle = base; x.fillRect(0, 0, 512, 512);
 const sh = (a) => `rgba(0,0,0,${a})`, li = (a) => `rgba(255,255,255,${a})`;
 if (kind === 'wood') { for (let i = 0; i < 8; i++) { x.fillStyle = i % 2 ? sh(.06) : li(.05); x.fillRect(0, i * 64, 512, 64); x.fillStyle = sh(.25); x.fillRect(0, i * 64, 512, 2); x.fillRect(((i * 197) % 512), i * 64, 2, 64); }
  for (let i = 0; i < 260; i++) { x.strokeStyle = sh(.05 + Math.random() * .05); x.beginPath(); const yy = Math.random() * 512; x.moveTo(0, yy); x.bezierCurveTo(170, yy + 4, 340, yy - 4, 512, yy); x.stroke(); } }
 else if (kind === 'tile' || kind === 'tilebig') { const n = kind === 'tile' ? 4 : 2, s = 512 / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { x.fillStyle = (i + j) % 2 ? sh(.03) : li(.03); x.fillRect(i * s, j * s, s, s); } x.strokeStyle = sh(.22); x.lineWidth = 4; for (let i = 0; i <= n; i++) { x.beginPath(); x.moveTo(i * s, 0); x.lineTo(i * s, 512); x.moveTo(0, i * s); x.lineTo(512, i * s); x.stroke(); } }
 else if (kind === 'concrete') { for (let i = 0; i < 3000; i++) { x.fillStyle = Math.random() < .5 ? sh(.05) : li(.05); x.fillRect(Math.random() * 512, Math.random() * 512, 2 + Math.random() * 3, 2 + Math.random() * 3); } }
 else if (kind === 'carpet') { for (let i = 0; i < 9000; i++) { x.fillStyle = Math.random() < .5 ? sh(.07) : li(.06); x.fillRect(Math.random() * 512, Math.random() * 512, 1.5, 1.5); } }
 else if (kind === 'deck') { for (let i = 0; i < 4; i++) { x.fillStyle = sh(.35); x.fillRect(0, i * 128 + 122, 512, 6); for (let k = 0; k < 40; k++) { x.strokeStyle = sh(.06); x.beginPath(); const yy = i * 128 + Math.random() * 120; x.moveTo(0, yy); x.lineTo(512, yy + (Math.random() - .5) * 6); x.stroke(); } } }
 const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
/* cote pe canvas 2D */
function stDim(x, x1, y1, x2, y2, txt, off, k) {
 const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy) || 1, nx = -dy / L * off, ny = dx / L * off;
 x.save(); x.strokeStyle = '#8b8b8b'; x.fillStyle = '#d8d8d8'; x.lineWidth = 1;
 x.beginPath(); x.moveTo(x1, y1); x.lineTo(x1 + nx * 1.15, y1 + ny * 1.15); x.moveTo(x2, y2); x.lineTo(x2 + nx * 1.15, y2 + ny * 1.15);
 x.moveTo(x1 + nx, y1 + ny); x.lineTo(x2 + nx, y2 + ny); x.stroke();
 [[x1, y1], [x2, y2]].forEach(([a, b]) => { x.beginPath(); x.moveTo(a + nx - 4, b + ny + 4); x.lineTo(a + nx + 4, b + ny - 4); x.stroke(); });
 x.font = `600 ${k || 12}px Inter,Arial`; x.textAlign = 'center'; x.textBaseline = 'middle';
 const mx = (x1 + x2) / 2 + nx * 1.6, my = (y1 + y2) / 2 + ny * 1.6; x.translate(mx, my); let a = Math.atan2(dy, dx); if (a > Math.PI / 2 || a < -Math.PI / 2) a += Math.PI; x.rotate(a); x.fillText(txt, 0, 0); x.restore();
}
/* chip în bara principală + revenire automată în ultimul domeniu */
function stChip() {
 const c = $('#trialChip'); if (!c) return; const id = LS.get('atelia.domain') || 'mob', d = DOMAINS.find(x => x.id === id) || DOMAINS[0];
 const left = typeof trialLeft === 'function' ? trialLeft() : 0;
 if (typeof planActive === 'function' && planActive()) { c.textContent = `${d.ic} ${d.n} · ${planName()} ✓`; return; }
 c.textContent = `${d.ic} ${d.n} · ${left > 0 ? WL(`test gratuit: ${left} ${left === 1 ? 'zi' : 'zile'}`, `free trial: ${left} ${left === 1 ? 'day' : 'days'}`) : WL('testul s-a încheiat', 'trial ended')}`;
}
const ROLE_DOMAIN = {mobila: 'mob', arhitect: 'arh', designer: 'int', constructor: 'ren', client: 'int'};
{
 const _od = openDomains;
 openDomains = function () {
  _od();
  const p = typeof getProfile === 'function' ? getProfile() : null, rec = p && ROLE_DOMAIN[p.role], cur = LS.get('atelia.domain');
  $$('.dcard').forEach(b => {
   const id = b.dataset.d, d = DOMAINS.find(x => x.id === id); if (!d || !d.on) return;
   if (id === rec && !b.querySelector('.drec')) b.insertAdjacentHTML('beforeend', `<i class="drec">${WL('Recomandat pentru profilul tău', 'Recommended for your profile')}</i>`);
   if (id === cur) b.classList.add('cur');
   const prev = b.onclick;
   b.onclick = () => {
    if (ST.reg[id]) return stOpen(id);
    stClose(); LS.set('atelia.domain', id); const wa = $('#winApp'); if (wa && id !== 'win') wa.hidden = true;
    if (id === 'win') { LS.set('atelia.welcome', '1'); openWindows(); } else if (prev) prev();
    stChip();
   };
  });
 };
 if (typeof trialChip === 'function') { const _tc = trialChip; trialChip = function () { _tc(); stChip(); }; }
 /* la pornire: dacă ultimul domeniu e un studio, îl redeschidem după ce primul pas (termeni, profil) e gata */
 let tries = 0;
 const boot = () => {
  const id = LS.get('atelia.domain'); if (!id || id === 'mob' || ++tries > 120) return;
  const M = $('#modal'), ready = LS.get('atelia.welcome') === '1' && (!M || M.hidden) && $('#splash') && $('#splash').classList.contains('off');
  if (!ready) return setTimeout(boot, 500);
  if (ST.reg[id]) { if (!ST.reg[id].noBoot) stOpen(id); } else if (id === 'win' && typeof openWindows === 'function') openWindows();
 };
 setTimeout(boot, 1500);
 /* conversia prețurilor la schimbarea monedei */
 if (typeof convertPrices === 'function') { const _cp = convertPrices; convertPrices = function (f) { _cp(f); ST.conv.forEach(fn => { try { fn(f); } catch (e) {} }); }; }
 const st = document.createElement('style'); st.textContent = `
#stApp{position:fixed;inset:0;z-index:56;background:var(--bg,#0d0d0d);color:var(--txt);display:flex;flex-direction:column;font-family:Inter,Arial}
#stApp[hidden]{display:none}
.sttop{display:flex;gap:8px;align-items:center;padding:10px 12px;border-bottom:1px solid var(--line);flex-wrap:wrap;background:#101010}
.sttop .inp{flex:1 1 180px;max-width:300px;height:38px}.sttop .ckb,.sttop .btn,.sttabs .ckb,.stvbar .ckb{flex:0 0 auto;width:auto;padding:8px 12px;min-height:38px}
#stApp{color-scheme:dark}#stApp select.inp{background:#161616;color:var(--txt)}.stttl{font-weight:700;font-size:14px;color:var(--gold);white-space:nowrap}
.stacts{display:flex;gap:6px;flex-wrap:wrap}.sttot{margin-left:auto;font-size:14px;white-space:nowrap}.sttot b{color:var(--gold)}
.stbody{flex:1;display:grid;grid-template-columns:270px 1fr 330px;min-height:0}
.stbody.two{grid-template-columns:300px 1fr}
.stside{border-right:1px solid var(--line);overflow:auto;padding:12px;display:flex;flex-direction:column;gap:10px}
.stright{border-left:1px solid var(--line);overflow:auto;padding:12px;display:flex;flex-direction:column;gap:10px}
.stmain{position:relative;min-width:0;min-height:0;display:flex;flex-direction:column}
.stview{position:relative;flex:1;min-height:260px;background:#121417;overflow:hidden}
.stview canvas{display:block;width:100%;height:100%;touch-action:none}
.stvbar{position:absolute;top:10px;left:10px;display:flex;gap:6px;z-index:2;flex-wrap:wrap}
.stvbar .ckb{background:rgba(20,20,20,.86);backdrop-filter:blur(4px)}
.stvbar .ckb.on{border-color:var(--gold);color:var(--gold)}
.sthint{position:absolute;bottom:10px;left:10px;right:10px;font-size:12px;color:#9a9a9a;pointer-events:none;text-shadow:0 1px 2px #000}
.stbot{padding:10px 12px;overflow:auto;max-height:40vh;border-top:1px solid var(--line);flex:none}
.sth{font:700 11px Inter,Arial;letter-spacing:.08em;text-transform:uppercase;color:var(--mut);margin:4px 0 2px}
.stcat{display:grid;grid-template-columns:repeat(2,1fr);gap:6px}
.stcat button{display:flex;flex-direction:column;align-items:flex-start;gap:2px;text-align:left;background:#171717;border:1px solid var(--line);border-radius:12px;padding:9px;color:var(--txt);cursor:pointer;font:600 12px Inter,Arial;min-height:56px}
.stcat button:hover{border-color:#5a4a28}.stcat button span{font-size:20px}.stcat button small{font-weight:400;color:var(--mut);font-size:11px}
.stgrid{display:grid;grid-template-columns:1fr 1fr;gap:8px}.stgrid .pf{margin:0}.stgrid .full{grid-column:1/-1}
#stApp .pf span{font-size:12px}#stApp select.inp{height:40px;padding:6px 8px;appearance:auto}
.stsw{display:flex;flex-wrap:wrap;gap:6px}.stsw button{width:30px;height:30px;border-radius:50%;border:2px solid #333;cursor:pointer;padding:0}
.stsw button.on{border-color:var(--gold);box-shadow:0 0 0 2px #000 inset}
.stcard{background:#151515;border:1px solid var(--line);border-radius:12px;padding:10px}
.stkpi{display:grid;grid-template-columns:1fr 1fr;gap:6px}.stkpi div{background:#151515;border:1px solid var(--line);border-radius:10px;padding:8px}.stkpi b{display:block;font-size:17px;color:var(--gold)}.stkpi small{color:var(--mut);font-size:11px}
.sttabw{overflow:auto;border:1px solid var(--line);border-radius:12px}
.sttab{width:100%;border-collapse:collapse;font-size:12.5px}.sttab th,.sttab td{padding:7px 8px;border-bottom:1px solid #222;text-align:left;vertical-align:middle}
.sttab th{background:#161616;color:var(--mut);font-weight:600;position:sticky;top:0}.sttab .num{text-align:right;white-space:nowrap}
.sttab td small{display:block;color:var(--mut);font-size:11px}.sttab tr.stg td{color:var(--gold);font-weight:700;background:#14120d}
.sttab tfoot td{font-weight:600;background:#141414}.sttab .stp{width:86px;height:30px;padding:2px 6px;text-align:right}
.stlist{display:flex;flex-direction:column;gap:6px}
.stitem{display:flex;gap:8px;align-items:center;justify-content:space-between;background:#161616;border:1px solid var(--line);border-radius:10px;padding:8px 10px;color:var(--txt);cursor:pointer;text-align:left;font:13px Inter,Arial}
.stitem.on{border-color:var(--gold);background:#1c1810}.stitem small{color:var(--mut);display:block;font-size:11px}
.sttabs{display:flex;gap:6px;flex-wrap:wrap}.sttabs .ckb.on{border-color:var(--gold);color:var(--gold)}
.stnote{font-size:12px;color:var(--mut);line-height:1.45}
.stwarn{font-size:12.5px;line-height:1.4;padding:8px 10px;border-radius:10px;background:#1f1a10;border:1px solid #5a4a28}
.stwarn.err{background:#241313;border-color:#7a2d2d}.stwarn.ok{background:#11201a;border-color:#2d6b4f}
.dcard.cur{box-shadow:0 0 0 1px var(--gold) inset}.dcard .drec{font-style:normal;font-size:10.5px;color:var(--gold);margin-top:4px}
@media(max-width:1100px){.stbody{grid-template-columns:250px 1fr}.stright{grid-column:1/-1;border-left:0;border-top:1px solid var(--line);max-height:none}}
@media(max-width:860px){.stbody,.stbody.two{grid-template-columns:1fr;display:flex;flex-direction:column;overflow:auto}.stside,.stright{border:0;border-bottom:1px solid var(--line);overflow:visible}
 .stview{min-height:56vh;flex:none}.stbot{max-height:none}.sttot{margin-left:auto}.sttop{gap:6px;padding:8px}.sttop .inp{max-width:none;flex:1 1 140px}.stttl{display:none}
 .stacts{flex-wrap:nowrap;overflow-x:auto;width:100%;order:3;scrollbar-width:none}.stacts>*{flex:0 0 auto}.stacts select.inp{max-width:150px!important}
 .stmain{order:0;flex:none}.stside{order:1;flex:none}.stright{order:2;flex:none}.stcat{display:flex;overflow-x:auto;scrollbar-width:none}.stcat button{flex:0 0 132px}}`;
 document.head.appendChild(st);
}
