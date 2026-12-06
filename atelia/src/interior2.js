/* ============ Design interior — nivel profesional (extensie) ============
   1) Catalog mărit: baie, copii, electrocasnice, living/dormitor/decor în plus (modele 3D procedurale, fără fișiere externe).
   2) Vedere de om: camera la 1,6 m înălțime, din fiecare colț al camerei.
   3) Perete de accent: un perete în altă culoare decât restul. */
Object.assign(ICATS, {bath: WL('Baie', 'Bathroom'), kid: WL('Cameră copii', 'Kids room'), app: WL('Electrocasnice', 'Appliances')});
Object.assign(IT, {
 sofa2: {n: WL('Canapea 2 locuri', '2-seat sofa'), ic: '🛋️', c: 'liv', w: 1650, d: 900, h: 820, col: 'tex', p: 2400, wall: 1},
 sidet: {n: WL('Măsuță laterală', 'Side table'), ic: '◽', c: 'liv', w: 500, d: 500, h: 550, col: 'wood', p: 290},
 console: {n: WL('Consolă', 'Console table'), ic: '▭', c: 'liv', w: 1200, d: 350, h: 800, col: 'wood', p: 850, wall: 1},
 sideboard: {n: WL('Bufet / sideboard', 'Sideboard'), ic: '🗄️', c: 'liv', w: 1600, d: 450, h: 800, col: 'wood', p: 1900, wall: 1},
 fireplace: {n: WL('Șemineu electric', 'Electric fireplace'), ic: '🔥', c: 'liv', w: 1300, d: 320, h: 950, col: 'pot', p: 2600, wall: 1},
 bench: {n: WL('Bancă la pat', 'Bed bench'), ic: '▬', c: 'bed', w: 1300, d: 420, h: 450, col: 'tex2', p: 690},
 vanityt: {n: WL('Masă de toaletă', 'Vanity table'), ic: '💄', c: 'bed', w: 1000, d: 450, h: 760, col: 'wood', p: 980, wall: 1},
 barstool: {n: WL('Scaun de bar', 'Bar stool'), ic: '🪑', c: 'din', w: 420, d: 420, h: 760, col: 'tex2', p: 340},
 bookl: {n: WL('Bibliotecă joasă', 'Low bookcase'), ic: '📚', c: 'din', w: 1200, d: 350, h: 900, col: 'wood', p: 780, wall: 1},
 tub: {n: WL('Cadă 170×75', 'Bathtub 170×75'), ic: '🛁', c: 'bath', w: 1700, d: 750, h: 580, col: '#f4f4f1', p: 1800, wall: 1},
 shower: {n: WL('Cabină duș 90×90', 'Shower 90×90'), ic: '🚿', c: 'bath', w: 900, d: 900, h: 2000, col: '#f4f4f1', p: 1600, wall: 1},
 wc: {n: WL('Vas WC suspendat', 'Wall-hung WC'), ic: '🚽', c: 'bath', w: 380, d: 540, h: 800, col: '#f4f4f1', p: 1100, wall: 1},
 basin: {n: WL('Lavoar cu mască', 'Vanity basin'), ic: '🚰', c: 'bath', w: 800, d: 460, h: 860, col: 'wood', p: 1500, wall: 1},
 washer: {n: WL('Mașină de spălat', 'Washing machine'), ic: '🧺', c: 'bath', w: 600, d: 600, h: 850, col: '#f2f2f2', p: 1900, wall: 1},
 towelr: {n: WL('Calorifer port-prosop', 'Towel radiator'), ic: '♨️', c: 'bath', w: 500, d: 80, h: 1200, col: 'metal', p: 450, wall: 1, e: 200},
 bmirror: {n: WL('Oglindă cu LED', 'LED mirror'), ic: '🪞', c: 'bath', w: 800, d: 35, h: 700, col: 'metal', p: 520, wall: 1, e: 1100},
 bunk: {n: WL('Pat etajat', 'Bunk bed'), ic: '🛏️', c: 'kid', w: 1000, d: 2050, h: 1650, col: 'wood', p: 2300, wall: 1},
 crib: {n: WL('Pătuț bebeluș', 'Baby crib'), ic: '👶', c: 'kid', w: 660, d: 1240, h: 900, col: '#f1ece3', p: 950, wall: 1},
 toybox: {n: WL('Cutie jucării', 'Toy box'), ic: '🧸', c: 'kid', w: 800, d: 400, h: 450, col: 'tex3', p: 260, wall: 1},
 kdesk: {n: WL('Birou copil', 'Kids desk'), ic: '✏️', c: 'kid', w: 1000, d: 550, h: 650, col: 'wood', p: 520, wall: 1},
 fridge: {n: WL('Frigider combină', 'Fridge-freezer'), ic: '🧊', c: 'app', w: 700, d: 680, h: 1900, col: '#d7d8da', p: 3200, wall: 1},
 stove: {n: WL('Aragaz', 'Freestanding cooker'), ic: '🍳', c: 'app', w: 600, d: 600, h: 850, col: '#e8e8e8', p: 2100, wall: 1},
 ac: {n: WL('Aer condiționat', 'Air conditioner'), ic: '❄️', c: 'app', w: 850, d: 230, h: 300, col: '#f5f5f5', p: 2400, wall: 1, e: 2150},
 vase: {n: WL('Vază decorativă', 'Decorative vase'), ic: '🏺', c: 'dec', w: 220, d: 220, h: 420, col: 'pot', p: 120},
 sconce: {n: WL('Aplică de perete', 'Wall sconce'), ic: '💡', c: 'dec', w: 200, d: 160, h: 260, col: 'metal', p: 210, wall: 1, e: 1700},
 wshelf: {n: WL('Raft de perete', 'Wall shelf'), ic: '➖', c: 'dec', w: 1000, d: 220, h: 30, col: 'wood', p: 160, wall: 1, e: 1500},
 clock: {n: WL('Ceas de perete', 'Wall clock'), ic: '🕰️', c: 'dec', w: 400, d: 40, h: 400, col: 'metal', p: 180, wall: 1, e: 1800},
 rmirror: {n: WL('Oglindă rotundă', 'Round mirror'), ic: '🪞', c: 'dec', w: 700, d: 30, h: 700, col: 'metal', p: 420, wall: 1, e: 1150}
});

/* culoare: cod de stil (wood, tex…) sau o culoare fixă (#hex) pentru sanitare și electrocasnice */
{ const _iItem = typeof iItem === 'function' ? iItem : null;
  if (_iItem) iItem = function (t, p) { const it = _iItem(t, p); const d = IT[t]; if (d && /^#/.test(d.col) && (!p || !p.col)) it.col = d.col; return it; }; }

{ const _iMesh = iMesh;
  iMesh = function (g, it, R) {
   if (!IT[it.t] || !I2[it.t]) return _iMesh(g, it, R);
   const M = v => v / 1000, w = M(it.w), d = M(it.d), h = M(it.h), col = new THREE.Color(it.col);
   const m = stMat(col), lite = stMat(col.clone().offsetHSL(0, -.05, .08)), dark = stMat('#222', {roughness: .5}),
    metal = stMat('#2a2a2a', {metalness: .6, roughness: .35}), chrome = stMat('#d8dbde', {metalness: .95, roughness: .12}),
    cer = stMat('#f6f6f3', {roughness: .18}), glass = stMat('#cfe3ea', {transparent: true, opacity: .28, roughness: .05, metalness: .1}),
    wood = stMat('#a5825f', {roughness: .7});
   const B = (bw, bh, bd, x, y, z, mm = m) => stBox(g, bw, bh, bd, x, y, z, mm);
   const C = (r1, r2, ch, x, y, z, mm = m, s = 24) => stCyl(g, r1, r2, ch, x, y, z, mm, s);
   const legs = (lw, ld, lh, r = .018, mm = dark) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([sx, sz]) => C(r, r, lh, sx * (lw / 2 - .05), lh / 2, sz * (ld / 2 - .05), mm, 10));
   I2[it.t]({w, d, h, m, lite, dark, metal, chrome, cer, glass, wood, B, C, legs, g, it, col});
  }; }
const I2 = {
 sofa2(o) { const {w, d, h, B, lite, legs} = o, arm = .18; legs(w, d, .1); B(w, .3, d, 0, .25, 0); B(w, h - .1, .2, 0, (h - .1) / 2 + .1, -d / 2 + .1);
  B(arm, .52, d, -w / 2 + arm / 2, .41, 0); B(arm, .52, d, w / 2 - arm / 2, .41, 0); const cw = (w - 2 * arm) / 2;
  for (let i = 0; i < 2; i++) { B(cw - .02, .14, d - .26, -w / 2 + arm + cw * (i + .5), .47, .06, lite); B(cw - .04, .42, .16, -w / 2 + arm + cw * (i + .5), .66, -d / 2 + .27, lite); } },
 sidet(o) { const {w, h, C, metal} = o; C(w / 2, w / 2, .03, 0, h - .015, 0); C(.018, .018, h - .03, 0, (h - .03) / 2, 0, metal, 10); C(w * .3, w * .3, .02, 0, .01, 0, metal); },
 console(o) { const {w, d, h, B, legs, metal} = o; B(w, .035, d, 0, h - .0175, 0); B(w - .1, .02, d - .06, 0, .25, 0); legs(w, d, h - .035, .014, metal); },
 sideboard(o) { const {w, d, h, B, dark, metal, legs} = o; B(w, h - .12, d, 0, (h - .12) / 2 + .12, 0); legs(w, d, .12, .015, metal); const n = Math.max(2, Math.round(w / .45));
  for (let i = 1; i < n; i++) B(.004, h - .16, .002, -w / 2 + w / n * i, (h - .12) / 2 + .12, d / 2 + .001, dark);
  for (let i = 0; i < n; i++) B(.012, .12, .02, -w / 2 + w / n * (i + .5) + w / n * .35, h * .6, d / 2 + .012, metal); },
 fireplace(o) { const {w, d, h, B, dark} = o; B(w, h, d, 0, h / 2, 0); B(w * .7, h * .42, .02, 0, h * .38, d / 2 + .005, dark);
  B(w * .62, .05, .01, 0, h * .24, d / 2 + .017, stMat('#ff8a3c', {emissive: new THREE.Color('#ff6a1a'), emissiveIntensity: 1.4})); B(w + .06, .05, d + .04, 0, h + .025, 0); },
 bench(o) { const {w, d, h, B, legs, lite} = o; B(w, .1, d, 0, h - .05, 0, lite); B(w, .06, d, 0, h - .13, 0); legs(w, d, h - .16, .02); },
 vanityt(o) { const {w, d, h, B, legs, dark, metal, chrome} = o; B(w, .04, d, 0, h - .02, 0); B(w * .4, .14, d - .04, w * .28, h - .11, 0); legs(w, d, h - .04, .016, dark);
  B(.12, .012, .02, w * .28, h - .11, d / 2 - .01, metal); B(w * .55, .7, .02, 0, h + .38, -d / 2 + .03, chrome); },
 barstool(o) { const {w, h, C, metal, m} = o; C(w / 2, w / 2, .06, 0, h - .03, 0, m); C(.02, .02, h - .1, 0, (h - .1) / 2 + .04, 0, metal, 10); C(w * .4, w * .42, .03, 0, .015, 0, metal);
  const r = new THREE.Mesh(new THREE.TorusGeometry(w * .3, .008, 6, 24), metal); r.rotation.x = Math.PI / 2; r.position.y = h * .35; o.g.add(r); },
 bookl(o) { const {w, d, h, B} = o, t = .022; B(t, h, d, -w / 2 + t / 2, h / 2, 0); B(t, h, d, w / 2 - t / 2, h / 2, 0); B(w, t, d, 0, h - t / 2, 0); B(w, .05, d, 0, .025, 0);
  B(w, h, .006, 0, h / 2, -d / 2 + .003, o.lite); B(t, h - .05, d, 0, h / 2, 0); B(w - 2 * t, t, d - .01, 0, h / 2, 0);
  const bc = ['#7c3b2e', '#2e4b5c', '#c9a55a', '#4f6b4a', '#ddd2bb']; let k = 0; for (const y0 of [.05, h / 2 + t / 2]) { let x = -w / 2 + .04; while (x < -.06) { const bw = .025 + (k % 4) * .008, bh = .2 + (k % 3) * .03; stBox(o.g, bw, bh, d * .7, x + bw / 2, y0 + bh / 2, 0, stMat(bc[k % 5])); x += bw + .003; k++; } } },
 tub(o) { const {w, d, h, B, cer, chrome} = o; B(w, h, d, 0, h / 2, 0, cer); B(w - .12, .02, d - .12, 0, h - .005, 0, stMat('#e9eef0', {roughness: .1})); B(w - .16, .006, d - .16, 0, h - .2, 0, stMat('#dde6ea'));
  o.C(.018, .018, .22, -w / 2 + .14, h + .11, 0, chrome, 10); B(.12, .02, .03, -w / 2 + .2, h + .2, 0, chrome); },
 shower(o) { const {w, d, h, B, cer, glass, chrome} = o; B(w, .08, d, 0, .04, 0, cer); B(.01, h - .1, d, w / 2 - .005, h / 2 + .05, 0, glass); B(w, h - .1, .01, 0, h / 2 + .05, d / 2 - .005, glass);
  B(.02, h - .1, .02, w / 2 - .01, h / 2 + .05, d / 2 - .01, chrome); o.C(.015, .015, h - .3, -w / 2 + .1, (h - .3) / 2 + .1, -d / 2 + .06, chrome, 8); o.C(.12, .12, .015, -w / 2 + .22, h - .15, -d / 2 + .2, chrome, 24); },
 wc(o) { const {w, d, h, B, cer, C} = o; B(w * .9, h, .12, 0, h / 2, -d / 2 + .06, stMat('#eeeeea')); B(.22, .12, .01, 0, h - .25, -d / 2 + .125, stMat('#d9d9d5'));
  C(w / 2, w * .42, .32, 0, .42, .06, cer, 28); B(w, .03, d - .14, 0, .6, .07, cer); },
 basin(o) { const {w, d, h, B, cer, chrome, dark} = o, bh = h - .2; B(w, bh - .2, d, 0, .2 + (bh - .2) / 2, 0); B(w - .02, .004, .002, 0, .2 + (bh - .2) / 2, d / 2 + .001, dark);
  B(w + .02, .14, d + .02, 0, bh + .07, 0, o.cer); B(w * .7, .02, d * .6, 0, bh + .14, .02, stMat('#e3e9ec', {roughness: .1}));
  o.C(.015, .015, .16, 0, bh + .22, -d / 2 + .08, chrome, 10); B(.02, .02, .1, 0, bh + .29, -d / 2 + .12, chrome); },
 washer(o) { const {w, d, h, B, m, dark, chrome} = o; B(w, h, d, 0, h / 2, 0, m); B(w - .04, .1, .005, 0, h - .07, d / 2 + .003, stMat('#dedede'));
  const r = new THREE.Mesh(new THREE.TorusGeometry(.19, .025, 10, 36), chrome); r.position.set(0, h * .45, d / 2 + .02); o.g.add(r);
  const gl = new THREE.Mesh(new THREE.CircleGeometry(.17, 36), stMat('#334048', {roughness: .1, metalness: .3})); gl.position.set(0, h * .45, d / 2 + .021); o.g.add(gl); },
 towelr(o) { const {w, h, B, chrome, C} = o; C(.014, .014, h, -w / 2 + .02, h / 2, 0, chrome, 10); C(.014, .014, h, w / 2 - .02, h / 2, 0, chrome, 10);
  for (let i = 0; i < 9; i++) { const t = new THREE.Mesh(new THREE.CylinderGeometry(.01, .01, w - .04, 8), chrome); t.rotation.z = Math.PI / 2; t.position.set(0, .05 + i * (h - .1) / 8, 0); o.g.add(t); } },
 bmirror(o) { const {w, h, B} = o; B(w, h, .025, 0, h / 2, 0, stMat('#fff7e6', {emissive: new THREE.Color('#ffe9bf'), emissiveIntensity: .7})); B(w - .04, h - .04, .006, 0, h / 2, .015, stMat('#b8c7ce', {metalness: .35, roughness: .08})); },
 bunk(o) { const {w, d, h, B, m, lite} = o, p = .06; [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([sx, sz]) => B(p, h, p, sx * (w / 2 - p / 2), h / 2, sz * (d / 2 - p / 2)));
  for (const y of [.25, h - .55]) { B(w, .06, d, 0, y, 0); B(w - .1, .14, d - .1, 0, y + .1, 0, stMat('#f2efe9')); B(w - .2, .1, .42, 0, y + .22, -d / 2 + .3, stMat('#fbfaf7')); B(w - .12, .03, d * .55, 0, y + .19, d * .18, lite); }
  B(.03, .2, d - .1, w / 2 - .02, h - .25, 0); for (let i = 0; i < 5; i++) B(.4, .03, .04, w / 2 - .2, .35 + i * (h - .7) / 4, d / 2 + .02, m); },
 crib(o) { const {w, d, h, B, legs} = o; legs(w, d, .3, .02, o.m); B(w, .06, d, 0, .3, 0); B(w - .06, .1, d - .06, 0, .38, 0, stMat('#ffffff'));
  for (const sx of [-1, 1]) for (let i = 0; i < 12; i++) B(.02, h - .33, .02, sx * (w / 2 - .01), .33 + (h - .33) / 2, -d / 2 + .05 + i * (d - .1) / 11);
  for (const sz of [-1, 1]) { B(w, .05, .03, 0, h - .025, sz * (d / 2 - .015)); B(w, h - .3, .03, 0, .3 + (h - .3) / 2, sz * (d / 2 - .015)); }
  for (const sx of [-1, 1]) B(.03, .04, d, sx * (w / 2 - .015), h - .02, 0); },
 toybox(o) { const {w, d, h, B, lite, dark} = o; B(w, h, d, 0, h / 2, 0); B(w + .02, .03, d + .02, 0, h + .015, 0, lite); B(.12, .03, .01, 0, h * .75, d / 2 + .005, dark); },
 kdesk(o) { const {w, d, h, B, legs, lite} = o; B(w, .03, d, 0, h - .015, 0, lite); legs(w, d, h - .03, .02, o.m); B(w * .35, .2, d - .05, w * .3, h - .13, 0); },
 fridge(o) { const {w, d, h, B, m, chrome, dark} = o; B(w, h, d, 0, h / 2, 0, stMat(o.col, {metalness: .55, roughness: .3})); B(w - .01, .004, .002, 0, h * .38, d / 2 + .001, dark);
  B(.02, .5, .03, w / 2 - .06, h * .65, d / 2 + .02, chrome); B(.02, .3, .03, w / 2 - .06, h * .25, d / 2 + .02, chrome); },
 stove(o) { const {w, d, h, B, m, dark, chrome} = o; B(w, h - .02, d, 0, (h - .02) / 2, 0); B(w, .01, d, 0, h - .015, 0, stMat('#111', {roughness: .2}));
  for (const [x, z, r] of [[-.15, -.12, .07], [.15, -.12, .09], [-.15, .13, .09], [.15, .13, .07]]) o.C(r, r, .008, x * w / .6, h - .006, z * d / .6, stMat('#2b2b2b'), 24);
  B(w - .08, h * .45, .006, 0, h * .38, d / 2 + .004, stMat('#1c1c1e', {roughness: .1})); B(w - .14, .02, .03, 0, h * .66, d / 2 + .02, chrome); },
 ac(o) { const {w, d, h, B, m, dark} = o; B(w, h, d, 0, h / 2, 0, m); B(w - .06, .03, .01, 0, .05, d / 2 + .004, dark); },
 vase(o) { const {w, h, C, m} = o; C(w * .3, w * .42, h * .55, 0, h * .275, 0, m, 24); C(w * .2, w * .3, h * .45, 0, h * .55 + h * .225, 0, m, 24); for (let i = 0; i < 3; i++) C(.004, .004, h * .7, (i - 1) * .03, h + h * .3, 0, stMat('#6b5a3c'), 6); },
 sconce(o) { const {w, h, d, B, metal, C} = o; B(.1, .12, .02, 0, h / 2, -d / 2 + .01, metal); C(w * .35, w / 2, h * .7, 0, h * .55, .04, stMat('#f7efdf', {emissive: new THREE.Color('#ffd08a'), emissiveIntensity: .8}), 24); },
 wshelf(o) { const {w, d, h, B, metal} = o; B(w, h, d, 0, h / 2, 0); B(.02, .12, .02, -w / 3, -.06, -d / 2 + .02, metal); B(.02, .12, .02, w / 3, -.06, -d / 2 + .02, metal);
  const bc = ['#7c3b2e', '#2e4b5c', '#c9a55a']; for (let i = 0; i < 5; i++) stBox(o.g, .03, .2, d * .7, -w / 2 + .1 + i * .035, h + .1, 0, stMat(bc[i % 3])); o.C(.06, .05, .12, w / 3, h + .06, 0, stMat('#e8e2d6')); },
 clock(o) { const {w, d, C, dark, metal} = o; const f = new THREE.Mesh(new THREE.CylinderGeometry(w / 2, w / 2, d, 40), metal); f.rotation.x = Math.PI / 2; f.position.set(0, w / 2, 0); o.g.add(f);
  const fc = new THREE.Mesh(new THREE.CircleGeometry(w / 2 - .02, 40), stMat('#f5f1e8')); fc.position.set(0, w / 2, d / 2 + .001); o.g.add(fc);
  o.B(.008, w * .3, .004, 0, w / 2 + w * .13, d / 2 + .004, dark); o.B(w * .22, .008, .004, w * .1, w / 2, d / 2 + .005, dark); },
 rmirror(o) { const {w, d, metal} = o; const f = new THREE.Mesh(new THREE.CylinderGeometry(w / 2, w / 2, d, 48), metal); f.rotation.x = Math.PI / 2; f.position.set(0, w / 2, 0); o.g.add(f);
  const mm = new THREE.Mesh(new THREE.CircleGeometry(w / 2 - .025, 48), stMat('#b8c7ce', {metalness: .35, roughness: .08})); mm.position.set(0, w / 2, d / 2 + .002); o.g.add(mm); }
};

/* ---------- vedere de om: din colțurile camerei, la 1,6 m ---------- */
let IEYE = -1;
function iEye() {
 if (typeof I3 === 'undefined' || !I3 || typeof iRoom !== 'function') return;
 const R = iRoom(), W = R.W / 1000, L = R.L / 1000, H = R.H / 1000, m = .35;
 IEYE = (IEYE + 1) % 5;
 if (IEYE === 4) { I3.ctl.minDistance = 0; I3.frame(W / 2, .9, L / 2, Math.max(W, L) * 1.25 + 1.5); toast(WL('Vedere de ansamblu', 'Overview')); return iEyeBtn(); }
 const c = [[m, L - m], [W - m, L - m], [W - m, m], [m, m]][IEYE];
 I3.ctl.target.set(W / 2, Math.min(1.25, H * .48), L / 2); I3.cam.position.set(c[0], Math.min(1.6, H - .3), c[1]); I3.ctl.update(); I3.req();
 toast(WL(`Vedere de om · colțul ${IEYE + 1} din 4 · rotește ușor cu degetul`, `Eye-level view · corner ${IEYE + 1} of 4`)); iEyeBtn();
}
function iEyeBtn() { const b = $('#iEye'); if (b) b.textContent = IEYE >= 0 && IEYE < 4 ? `👁 ${WL('Colțul', 'Corner')} ${IEYE + 1}/4` : `👁 ${WL('Vedere de om', 'Eye level')}`; }

/* ---------- perete de accent ---------- */
const IWALLS = {N: WL('Sus (N)', 'Top (N)'), E: WL('Dreapta (E)', 'Right (E)'), S: WL('Jos (S)', 'Bottom (S)'), W: WL('Stânga (V)', 'Left (W)')};

/* perete de accent în panoul camerei + buton „Vedere de om” în bara 3D */
{ const _iRight = iRight;
  iRight = function (...a) {
   const r = _iRight.apply(this, a);
   try {
    const R = iRoom(), host = $('#iWallC');
    if (host && !$('#iAccent')) {
     const d = document.createElement('label'); d.id = 'iAccent'; d.className = 'pf'; d.style.marginTop = '8px';
     d.innerHTML = `<span>${WL('Perete de accent (altă culoare)', 'Accent wall (other colour)')}</span><div style="display:flex;gap:6px"><select class="inp" id="iAccW"><option value="">${WL('— niciunul —', '— none —')}</option>${Object.entries(IWALLS).map(([k, n]) => `<option value="${k}"${R.accW === k ? ' selected' : ''}>${n}</option>`).join('')}</select><input type="color" class="inp" id="iAccC" value="${R.accC || '#3d5a6c'}" style="width:56px;padding:2px"></div>`;
     host.parentElement.after(d);
     const up = () => { const RR = iRoom(); RR.accW = $('#iAccW').value; RR.accC = $('#iAccC').value; iSave(); iRefresh(true); };
     $('#iAccW').onchange = up; $('#iAccC').onchange = up;
    }
   } catch (e) {}
   return r;
  }; }
{ const _b = i3Build;
  i3Build = function (...a) {
   const r = _b.apply(this, a);
   try {
    const R = iRoom();
    if (R.accW && R.accC && I3) { const wc = new THREE.Color(R.wall).getHex();
     I3.group.children.filter(o => o.userData && o.userData.side === R.accW).forEach(wg => wg.traverse(o => { if (o.isMesh && o.material && o.material.color && o.material.color.getHex() === wc) { o.material = o.material.clone(); o.material.color = new THREE.Color(R.accC); } }));
     I3.req(); }
    const bar = $('#iView .stvbar');
    if (bar && !$('#iEye')) { const b = document.createElement('button'); b.className = 'ckb'; b.id = 'iEye'; b.onclick = iEye; bar.appendChild(b); IEYE = -1; iEyeBtn(); }
   } catch (e) {}
   return r;
  }; }
