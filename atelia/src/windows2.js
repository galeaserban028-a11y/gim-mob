/* ============ Ferestre & uși — nivel profesional (extensie) ============
   1) Accesorii noi: jaluzea interioară, rulou exterior motorizat, glaf interior.
   2) Măsurare din gol de zidărie: scrii golul, tocul se calculează cu jocul de montaj.
   3) Fișă de montaj / producție PDF pentru echipă (desen cotat + detalii, fără prețuri). */
Object.assign(WIN_DEF_RATES, {blind: 120, rmotor: 450, isill: 60});
{ const _winPrice = winPrice;
  winPrice = function (it) {
   const p = _winPrice(it), r = Object.assign({}, WIN_DEF_RATES, WS.rates || {}), a = it.w * it.h / 1e6;
   const extra = (it.blind ? r.blind * a : 0) + (it.roller && it.rmotor ? r.rmotor : 0) + (it.isill ? r.isill * it.w / 1000 : 0);
   p.one += extra; p.total = p.one * (it.qty || 1); return p;
  }; }
{ const _winEditor = winEditor;
  winEditor = function (it) {
   let h = _winEditor(it);
   const chk = (k, l) => `<label class="chk"><input type="checkbox" data-wb="${k}"${it[k] ? ' checked' : ''}><span>${l}</span></label>`;
   const extra = chk('isill', WL('Glaf interior', 'Internal sill')) + chk('blind', WL('Jaluzea / rulou textil interior', 'Interior blind')) + (it.roller ? chk('rmotor', WL('Rulou motorizat (telecomandă)', 'Motorised shutter (remote)')) : '');
   h = h.replace(/(<label class="pf" style="max-width:160px"><span>)/, extra + '$1');
   const gap = `<div class="lab" style="margin:12px 0 6px">📏 ${WL('Din golul zidăriei', 'From the wall opening')}</div>
    <div class="pfgrid"><label class="pf"><span>${WL('Lățime gol (mm)', 'Opening width (mm)')}</span><input class="inp" type="number" id="wGW" placeholder="${it.w + 20}"></label>
    <label class="pf"><span>${WL('Înălțime gol (mm)', 'Opening height (mm)')}</span><input class="inp" type="number" id="wGH" placeholder="${it.h + 20}"></label>
    <label class="pf"><span>${WL('Joc montaj / latură (mm)', 'Fitting gap / side (mm)')}</span><input class="inp" type="number" id="wGJ" value="${WS.gapJ || 10}"></label>
    <label class="pf"><span>&nbsp;</span><button class="ckb" id="wGApply">${WL('Calculează tocul', 'Compute frame')}</button></label></div>`;
   return h.replace(/(<div class="lab" style="margin:12px 0 6px">[^<]*(Accesorii|Accessories))/, gap + '$1');
  }; }
function winFisaPDF() {
 const imgs = WS.items.map(it => { const c = document.createElement('canvas'); c.width = 1400; c.height = 1000; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height);
  const k = Math.min(760 / it.w, 860 / it.h); drawWin(x, it, 120 + (760 - it.w * k) / 2, 50, k, {dims: true});
  x.fillStyle = '#111'; x.font = '700 34px Inter,Arial'; x.fillText(`${it.name} · ${it.qty} ${WL('buc', 'pcs')}`, 940, 90); x.font = '400 26px Inter,Arial'; x.fillStyle = '#333';
  [`${WL('Toc', 'Frame')}: ${it.w} × ${it.h} mm`, `${WL('Gol zidărie', 'Opening')}: ~${it.w + 2 * (WS.gapJ || 10)} × ${it.h + 2 * (WS.gapJ || 10)} mm`, `${it.mat === 'al' ? WL('Aluminiu', 'Aluminium') : 'PVC'} · ${COLORS[it.color] || it.color}`,
   `${WL('Geam', 'Glazing')}: ${GLASS[it.glass]}`, it.sash.map(o => OPS[o]).join(' | '), [it.sill && WL('glaf ext.', 'ext. sill'), it.isill && WL('glaf int.', 'int. sill'), it.roller && (it.rmotor ? WL('rulou motorizat', 'motorised shutter') : WL('rulou', 'shutter')), it.blind && WL('jaluzea', 'blind'), it.net && `${it.net} ${WL('plase', 'screens')}`].filter(Boolean).join(' · ')]
   .forEach((t, i) => { const words = String(t).split(' '); let line = '', yy = 150 + i * 70; for (const w of words) { if (x.measureText(line + w).width > 420) { x.fillText(line, 940, yy); line = ''; yy += 32; } line += w + ' '; } x.fillText(line, 940, yy); });
  x.strokeStyle = '#999'; x.lineWidth = 2; x.strokeRect(940, 780, 420, 160); x.fillStyle = '#777'; x.font = '400 22px Inter,Arial'; x.fillText(WL('Observații montator:', 'Installer notes:'), 955, 815);
  return {c, t: `${it.name} — ${WIN_KINDS[it.kind] ? WIN_KINDS[it.kind].n : ''}`}; });
 return stPDF(`${WS.name}_${WL('fisa_montaj', 'install_sheet')}`, WL('Fișă de montaj — ', 'Installation sheet — ') + WS.name, `${WS.items.length} ${WL('poziții', 'positions')} · ${WS.items.reduce((a, i) => a + (i.qty || 1), 0)} ${WL('buc', 'pcs')}`, imgs, [],
  [WL('Verifică golurile pe șantier înainte de producție.', 'Check the openings on site before production.'), WL('Montaj: ancore/dibluri la max. 70 cm, spumă poliuretanică + bandă de etanșare interioară și exterioară.', 'Fixing: anchors max 70 cm apart, PU foam + inner and outer sealing tape.'), WL('Lasă jocul de montaj pe fiecare latură și calează tocul înainte de spumare.', 'Keep the fitting gap on each side and pack the frame before foaming.')]);
}
{ const _winRender = winRender;
  winRender = function () {
   _winRender();
   try {
    const cut = $('#wCut'); if (cut && !$('#wFisa')) { const b = document.createElement('button'); b.className = 'ckb'; b.id = 'wFisa'; b.textContent = WL('Fișă montaj PDF', 'Install sheet PDF'); b.onclick = () => winFisaPDF().catch(e => toast(e.message)); cut.after(b); }
    const it = WS.items.find(i => i.id === WS.sel); const ap = $('#wGApply');
    if (it && ap) ap.onclick = () => { const gw = +$('#wGW').value, gh = +$('#wGH').value, j = Math.max(0, Math.min(40, Math.round(+$('#wGJ').value || 10)));
     if (!gw && !gh) return toast(WL('Scrie lățimea și/sau înălțimea golului', 'Enter the opening width and/or height'));
     WS.gapJ = j; if (gw) it.w = Math.max(300, Math.round(gw - 2 * j)); if (gh) it.h = Math.max(300, Math.round(gh - 2 * j)); winSave(); winRender();
     toast(WL(`Toc calculat: ${it.w} × ${it.h} mm (joc ${j} mm pe latură)`, `Frame: ${it.w} × ${it.h} mm`)); };
   } catch (e) {}
  }; }
