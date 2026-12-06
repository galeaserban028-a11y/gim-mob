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
