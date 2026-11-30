/* ================== START: alegi ce proiectezi, nu primești direct o bucătărie ==================
   - după profil, aplicația deschide studioul potrivit meseriei (arhitect → Arhitectură, designer → Design interior, constructor → Renovări)
   - în studioul de mobilă alegi tipul de proiect: bucătărie, dormitor, living, hol, baie, birou sau gol */
const MSTART = [
 {k: 'kitchen', ic: '🍳', n: WL('Bucătărie', 'Kitchen'), d: WL('Corpuri jos și sus, blat, coloană frigider', 'Base and wall units, worktop, fridge column')},
 {k: 'bedroom', ic: '🛏️', n: WL('Dormitor & dressing', 'Bedroom & wardrobe'), d: WL('Dulap pe perete, comodă, noptieră', 'Wall wardrobe, dresser, nightstand')},
 {k: 'living', ic: '📺', n: WL('Living', 'Living room'), d: WL('Comodă TV, biblioteci, poliță', 'TV unit, bookcases, shelf')},
 {k: 'hall', ic: '🚪', n: WL('Hol', 'Hallway'), d: WL('Pantofar, cuier deschis, dulapuri', 'Shoe cabinet, open coat rack, wardrobes')},
 {k: 'bath', ic: '🛁', n: WL('Baie', 'Bathroom'), d: WL('Mască lavoar, dulap oglindă, coloană', 'Vanity, mirror cabinet, tall unit')},
 {k: 'office', ic: '🖥️', n: WL('Birou', 'Home office'), d: WL('Blat de lucru, sertare, dulapuri înalte', 'Desk top, drawers, tall cabinets')},
 {k: 'empty', ic: '➕', n: WL('Proiect gol', 'Empty project'), d: WL('Pornești de la zero, cu camera ta', 'Start from scratch in your room')}];
function mStartProject(k) {
 const items = [], row = (list, off = 0) => { let x = off; for (const [t, p] of list) { const w = (p && p.w) || TYPES[t].w; items.push(makeCab(t, Object.assign({wall: 'back', s: x + w / 2}, p || {}))); x += w; } return x; };
 let name = MSTART.find(m => m.k === k).n, room = {w: 3600, d: 3200, h: 2600, left: false, right: false};
 if (k === 'kitchen') {
  try { const sp = normSpec(parseBrief(WL('bucătărie liniară 3200 mm, frigider în coloană, mașină de vase, fronturi albe, blat stejar', 'straight kitchen 3200 mm, fridge in tall unit, dishwasher, white fronts, oak worktop')), 'local'); const p = buildFromSpec(sp); p.name = name; return p; } catch (e) { row([['tall_fridge'], ['base_sink'], ['base_dish'], ['base_hob'], ['base_drawer3']]); }
 } else if (k === 'bedroom') {
  room.w = 4000; let x = 0;
  try { items.push(...fillPlan(makeSpace({wall: 'back', s: 1200, w: 2400, h: 2400, d: 600, e: 0}))); x = 2400; } catch (e) { x = row([['ward3'], ['ward1']]); }
  row([['dresser'], ['nightstand']], x + 200);
 } else if (k === 'living') {
  room.w = 4200; const x = row([['shelf_unit'], ['tv_unit', {w: 1800}], ['shelf_unit']], 400); items.push(makeCab('shelf', {wall: 'back', s: 400 + 800 + 900, w: 1400, e: 1500})); void x;
 } else if (k === 'hall') { room = {w: 3000, d: 1800, h: 2600, left: false, right: false}; row([['ward1'], ['ward1'], ['hall_open'], ['shoe']]);
 } else if (k === 'bath') { room = {w: 2400, d: 2000, h: 2500, left: false, right: false}; row([['vanity', {w: 900}], ['tall_open', {h: 1800}]], 300); items.push(makeCab('wall_mirror', {wall: 'back', s: 300 + 450, w: 900}));
 } else if (k === 'office') { room.w = 3400; const x = row([['tall_door'], ['base_drawer3'], ['base_door2', {w: 1000}], ['tall_door']], 0); items.push(makeCab('counter', {wall: 'back', s: 600 + 800, w: 1600})); items.push(makeCab('shelf', {wall: 'back', s: 600 + 800, w: 1400, e: 1500})); void x; }
 return {v: 3, pid: nid(), name, room, mat: {body: 'W1000', front: k === 'kitchen' ? 'W1000' : 'H1145', counter: 'H1145'}, custom: {}, rates: {...DEFAULT_RATES}, std: {...STD_DEF}, items};
}
/* înainte să înlocuim proiectul curent, îl punem în lista de proiecte, ca să nu se piardă nimic */
function keepCurrent() { try { if (!S || !S.items || !S.items.length || /demo/i.test(S.name || '')) return; const L = localProjects(); L[S.name || 'Proiect'] = {t: Date.now(), d: ser()}; LS.set('atelia.projects', JSON.stringify(L)); } catch (e) {} }
function openStart() {
 modalState = {start: 1}; const has = S && S.items && S.items.length;
 let rec = []; try { const L = localProjects(); rec = Object.keys(L).map(k => ({k, t: L[k].t})).filter(r => r.k !== S.name).sort((a, b) => b.t - a.t).slice(0, 3); } catch (e) {}
 openModal(`${mhead(WL('Ce proiectezi?', 'What are you designing?'), WL('Alege încăperea — pornești cu un model pe care îl modifici cum vrei', 'Pick the room — you start from a model you can change as you like'))}
 ${has ? `<button class="ckb wide" id="stCont" style="margin-bottom:8px;text-align:left">↩ ${WL('Continuă proiectul curent', 'Continue current project')}: <b>${esc(S.name || '')}</b></button>` : ''}
 ${rec.length ? `<div class="sth">${WL('Proiectele tale recente', 'Your recent projects')}</div><div class="ckbtns" style="flex-wrap:wrap;margin-bottom:10px">${rec.map(r => `<button class="ckb" data-rec="${esc(r.k)}" style="flex:0 1 auto">📁 ${esc(r.k)}</button>`).join('')}</div><div class="sth">${WL('Sau începe unul nou', 'Or start a new one')}</div>` : ''}
 <div class="dgrid">${MSTART.map(m => `<button class="dcard" data-ms="${m.k}"><span class="dic">${m.ic}</span><b>${esc(m.n)}</b><small>${esc(m.d)}</small></button>`).join('')}</div>
 <div class="stnote" style="margin-top:6px">${WL('Poți descrie și în cuvinte ce vrei: butonul „Generează” din stânga face proiectul din text.', 'You can also describe it in words: the “Generate” button on the left builds the project from text.')}</div>`, true);
 const done = () => { LS.set('atelia.welcome', '1'); closeModal(true); if (typeof onbRender === 'function') setTimeout(onbRender, 300); };
 const c = $('#stCont'); if (c) c.onclick = done;
 $$('[data-rec]').forEach(b => b.onclick = () => { const p = localProjects()[b.dataset.rec]; if (!p) return; keepCurrent(); try { undoS.push(ser()); } catch (e) {} load(p.d); setCam('3d'); done(); toast(WL('Proiect deschis', 'Project opened')); });
 $$('[data-ms]').forEach(b => b.onclick = () => { const p = mStartProject(b.dataset.ms); keepCurrent(); try { undoS.push(ser()); } catch (e) {} load(JSON.stringify(p)); setCam('3d'); done(); toast(WL(`${p.name}: atinge un corp ca să-l modifici sau adaugă din Catalog`, `${p.name}: tap a cabinet to edit it or add more from the Catalogue`)); });
}
{
 /* cardul „Mobilă la comandă” deschide alegerea încăperii */
 const _od = openDomains;
 openDomains = function () { _od(); const b = $('.dcard[data-d="mob"]'); if (b) { b.onclick = () => { if (typeof stClose === 'function') stClose(); LS.set('atelia.domain', 'mob'); const wa = $('#winApp'); if (wa) wa.hidden = true; if (typeof stChip === 'function') stChip(); setTimeout(openStart, 60); }; } };
 /* prima pornire: după profil mergi direct în studioul meseriei tale */
 openWelcome = () => {
  const go = () => { const p = getProfile(), rec = p && ROLE_DOMAIN[p.role];
   if (p && p.role === 'mobila') { LS.set('atelia.domain', 'mob'); return openStart(); }
   if (rec && rec !== 'mob' && p.role !== 'client' && ST.reg[rec]) return stOpen(rec);
   openDomains(); };
  if (!getProfile()) openProfile({first: true, next: go}); else openDomains();
 };
}

/* Catalog: dacă tipul ales nu încape la lățimea standard, îl potrivim în cel mai mare gol liber (min. 150 mm). */
{
  const _chooseType = chooseType;
  chooseType = function (type) {
    const t = TYPES[type], n0 = S.items.length;
    _chooseType(type);
    if (radialCtx !== 'new' || !t || S.items.length > n0 || t.cat === 'decor' || t.w <= 200) return;
    const w0 = t.w;
    try {
      for (let w = Math.floor((w0 - 50) / 50) * 50; w >= 150; w -= 50) {
        t.w = w; _chooseType(type);
        if (S.items.length > n0) { toast(WL('Adăugat: ' + t.n + ' · lățime potrivită la ' + w + ' mm ca să încapă', 'Added: ' + t.n + ' · width fitted to ' + w + ' mm')); break; }
      }
    } finally { t.w = w0; }
    if (S.items.length > n0) return;
    /* pereții sunt plini: îl punem liber în cameră (ca insulă), de unde îl muți unde vrei */
    const c = makeCab(type); c.wall = 'back';
    for (let off = 900; off + c.d <= S.room.d && S.items.length === n0; off += 100) {
      c.off = off;
      for (let x = c.w / 2; x <= S.room.w - c.w / 2 + 1; x += 50) {
        c.s = x;
        if (okPlace(c)) { mutate(() => S.items.push(c)); rebuildItem(c); select(c.id); toast(WL('Pereții sunt plini — l-am pus liber în cameră, la ' + off + ' mm de perete. Mută-l unde vrei.', 'Walls are full — placed it free in the room, ' + off + ' mm from the wall. Move it anywhere.')); break; }
      }
    }
  };
}
