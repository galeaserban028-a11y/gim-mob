/* Moșu' — personaj „rigged” desenat din cod (fără imagini).
   Bucăți separate: corp, brațe cu cot (IK), mâini cu poze, cap care se înclină/întoarce,
   ochi cu pleoape, sprâncene, gură pe sunete (viseme), mustață și barbă care urmează falca.
   Spațiu de lucru: 1080×1920 (ca vechiul desen), centrul capului ~ (540,860). */
(function () {
  const C = {
    skin: '#f3c7a1', skinS: '#dc9d78', skinH: '#ffe4cc', blush: 'rgba(232,120,110,.32)', line: '#3d2418',
    beard: '#fbfbfd', beardS: '#d5dbe6', beardH: '#ffffff', cap: '#6e5b48', capS: '#4b3e31', capH: '#8a7660',
    vest: '#2f5c45', vestS: '#1c3a2b', vestH: '#3f7558', shirt: '#f5f2ec', shirtS: '#d6d0c4',
    red: '#e8173a', redS: '#9c0a1a', redH: '#ff5a6e', frame: '#4a372a', iris: '#5b3a22', mouth: '#5a1e1c', tongue: '#d8606a', teeth: '#fbfbf6'
  };
  const cl = (x, a, b) => x < a ? a : x > b ? b : x, lerp = (a, b, k) => a + (b - a) * k;
  const sm = x => { x = cl(x, 0, 1); return x * x * (3 - 2 * x) };
  const back = x => { x = cl(x, 0, 1); const s = 1.6; return 1 + (s + 1) * Math.pow(x - 1, 3) + s * Math.pow(x - 1, 2) };
  const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s) };

  let g; // current 2D context
  const P = () => g.beginPath();
  function fillLine(fill, lw, col) { g.fillStyle = fill; g.fill(); if (lw) { g.lineWidth = lw; g.strokeStyle = col || C.line; g.lineJoin = 'round'; g.stroke() } }
  // fill current path, then paint a shadow / highlight clipped inside it
  function shaded(path, base, shade, hi, lw) {
    g.save(); path(); g.fillStyle = base; g.fill(); g.clip();
    if (shade) { g.fillStyle = shade[0]; P(); shade[1](); g.fill() }
    if (hi) { g.fillStyle = hi[0]; P(); hi[1](); g.fill() }
    g.restore(); if (lw) { g.save(); path(); g.lineWidth = lw; g.strokeStyle = C.line; g.lineJoin = 'round'; g.stroke(); g.restore() }
  }

  /* ---------- body ---------- */
  function body(S) {
    const br = S.breathe, sh = 1 + br * 0.012;
    g.save(); g.translate(540, 1300); g.rotate(S.lean * 0.6); g.scale(sh, sh); g.translate(-540, -1300);
    const torso = () => { P(); g.moveTo(130, 1960); g.bezierCurveTo(120, 1480, 290, 1262, 540, 1252); g.bezierCurveTo(790, 1262, 960, 1480, 950, 1960); g.closePath() };
    shaded(torso, C.shirt, [C.shirtS, () => { g.ellipse(760, 1700, 260, 520, 0, 0, 7) }], null, 7);
    // vest halves
    const vl = () => { P(); g.moveTo(130, 1960); g.bezierCurveTo(124, 1480, 280, 1282, 425, 1262); g.lineTo(505, 1540); g.lineTo(540, 1960); g.closePath() };
    const vr = () => { P(); g.moveTo(950, 1960); g.bezierCurveTo(956, 1480, 800, 1282, 655, 1262); g.lineTo(575, 1540); g.lineTo(540, 1960); g.closePath() };
    shaded(vl, C.vest, [C.vestS, () => { g.ellipse(170, 1750, 120, 460, 0.1, 0, 7) }], [C.vestH, () => { g.ellipse(330, 1420, 60, 140, 0.5, 0, 7) }], 7);
    shaded(vr, C.vest, [C.vestS, () => { g.ellipse(820, 1700, 210, 520, -0.1, 0, 7) }], null, 7);
    // lapel lines + buttons + pocket
    g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 5; P(); g.moveTo(425, 1262); g.lineTo(470, 1420); g.stroke(); P(); g.moveTo(655, 1262); g.lineTo(610, 1420); g.stroke();
    for (const y of [1600, 1700, 1800]) { P(); g.arc(540, y, 12, 0, 7); fillLine('#c9b27a', 4); P(); g.arc(537, y - 3, 4, 0, 7); g.fillStyle = 'rgba(255,255,255,.6)'; g.fill() }
    P(); g.moveTo(300, 1560); g.lineTo(400, 1550); g.lineTo(402, 1574); g.lineTo(302, 1584); g.closePath(); g.fillStyle = 'rgba(0,0,0,.22)'; g.fill();
    // shirt collar
    P(); g.moveTo(450, 1250); g.lineTo(540, 1300); g.lineTo(505, 1345); g.closePath(); fillLine(C.shirt, 5);
    P(); g.moveTo(630, 1250); g.lineTo(540, 1300); g.lineTo(575, 1345); g.closePath(); fillLine(C.shirt, 5);
    g.restore();
  }
  function neck(S) {
    g.save(); g.translate(S.lean * 30, 0);
    const nk = () => { P(); g.moveTo(468, 1120); g.lineTo(612, 1120); g.lineTo(618, 1290); g.quadraticCurveTo(540, 1320, 462, 1290); g.closePath() };
    shaded(nk, C.skin, [C.skinS, () => { g.rect(440, 1110, 200, 70) }], null, 6);
    g.restore();
  }
  function bowtie(S) {
    const k = 1 + 0.03 * Math.sin(S.t * 2.1);
    g.save(); g.translate(540 + S.lean * 40 + S.turn * 8, 1268); g.rotate(S.tilt * 0.35); g.scale(k, 1);
    for (const s of [-1, 1]) {
      const w = () => { P(); g.moveTo(0, 0); g.lineTo(s * 72, -36); g.quadraticCurveTo(s * 92, -40, s * 92, 0); g.quadraticCurveTo(s * 92, 40, s * 72, 36); g.closePath() };
      shaded(w, C.red, [C.redS, () => { g.rect(s > 0 ? 0 : -100, 8, 100, 40) }], [C.redH, () => { g.ellipse(s * 55, -18, 22, 8, s * -0.4, 0, 7) }], 5);
      g.strokeStyle = 'rgba(120,0,20,.45)'; g.lineWidth = 3; P(); g.moveTo(s * 18, -6); g.quadraticCurveTo(s * 50, -14, s * 74, -22); g.stroke(); P(); g.moveTo(s * 18, 6); g.quadraticCurveTo(s * 50, 14, s * 74, 22); g.stroke();
    }
    P(); g.roundRect(-20, -21, 40, 42, 10); fillLine('#c8102e', 5);
    g.restore();
  }

  /* ---------- head ---------- */
  function head(S) {
    const tx = S.turn, op = S.open, jaw = op * 46; // jaw drop in px
    g.save();
    g.translate(540 + S.lean * 70, 1150 + S.nod); g.rotate(S.tilt); g.translate(-540, -1150);
    const fx = d => tx * d; // horizontal parallax for features at depth d
    // pencil (behind the ear, far side)
    g.save(); g.translate(fx(-30), 0); g.translate(770, 800); g.rotate(-1.01);
    P(); g.roundRect(-70, -13, 150, 26, 5); fillLine(C.red, 5); g.fillStyle = C.redH; g.fillRect(-66, -11, 142, 7);
    P(); g.moveTo(80, -13); g.lineTo(118, 0); g.lineTo(80, 13); g.closePath(); fillLine('#f2d2a0', 4); P(); g.moveTo(104, -5); g.lineTo(118, 0); g.lineTo(104, 5); g.closePath(); g.fillStyle = '#333'; g.fill();
    P(); g.rect(-88, -13, 20, 26); fillLine('#d9d4c8', 4); g.restore();
    // ears
    for (const s of [-1, 1]) {
      const ex = 540 + s * 205 + fx(-18 * s - 6), ew = 44 * (1 - 0.25 * s * tx);
      const ear = () => { P(); g.ellipse(ex, 880, ew, 70, s * 0.12, 0, 7) };
      shaded(ear, C.skin, [C.skinS, () => { g.ellipse(ex + s * 10, 890, ew * 0.55, 46, s * 0.12, 0, 7) }], null, 6);
    }
    // head shape
    const hx = 540 + fx(10);
    const skull = () => { P(); g.ellipse(hx, 860, 214, 266, 0, 0, 7) };
    shaded(skull, C.skin, [C.skinS, () => { g.ellipse(hx + 150 + fx(-40), 900, 140, 300, 0, 0, 7) }], [C.skinH, () => { g.ellipse(hx - 95 + fx(20), 760, 70, 46, -0.4, 0, 7) }], 7);
    // side hair
    for (const s of [-1, 1]) { P(); const x0 = 540 + s * 212 + fx(-4); g.moveTo(x0, 740); g.bezierCurveTo(x0 + s * 22, 790, x0 + s * 20, 860, x0 - s * 4, 920); g.bezierCurveTo(x0 - s * 26, 860, x0 - s * 24, 790, x0 - s * 26, 760); g.closePath(); fillLine('#efeff2', 5) }
    // forehead wrinkles
    g.strokeStyle = 'rgba(160,95,65,.45)'; g.lineWidth = 5; g.lineCap = 'round';
    const wr = 6 * S.brR;
    P(); g.moveTo(475 + fx(14), 702 - wr); g.quadraticCurveTo(540 + fx(14), 688 - wr * 1.4, 605 + fx(14), 702 - wr); g.stroke();
    P(); g.moveTo(488 + fx(14), 728 - wr); g.quadraticCurveTo(540 + fx(14), 718 - wr * 1.4, 592 + fx(14), 728 - wr); g.stroke();
    // cheeks
    g.fillStyle = C.blush; for (const s of [-1, 1]) { P(); g.ellipse(540 + s * 122 + fx(24), 925 - S.smile * 10, 48, 28, 0, 0, 7); g.fill() }
    // eyes
    eyes(S, fx);
    // nose
    const nx = 540 + fx(42);
    const nose = () => { P(); g.moveTo(nx - 6, 845); g.bezierCurveTo(nx - 34, 905, nx - 48, 950, nx - 18, 962); g.bezierCurveTo(nx + 6, 972, nx + 36, 962, nx + 38, 942); g.bezierCurveTo(nx + 30, 910, nx + 14, 880, nx + 8, 845); g.closePath() };
    shaded(nose, C.skin, [C.skinS, () => { g.ellipse(nx + 26, 930, 22, 40, 0, 0, 7) }], [C.skinH, () => { g.ellipse(nx - 18, 935, 9, 14, 0.3, 0, 7) }], 6);
    // beard (follows the jaw) + mouth + mustache
    beard(S, fx, jaw); mouth(S, fx, jaw); mustache(S, fx, jaw);
    // glasses on top
    glasses(S, fx);
    cap(S, fx);
    g.restore();
  }
  function eyes(S, fx) {
    for (const s of [-1, 1]) {
      const ex = 540 + s * 85 + fx(30 - s * 4), ey = 832, rx = 26 * (1 - 0.15 * s * S.turn), ry = 20;
      const lidTop = lerp(-ry - 2, ry + 1, cl(S.blink + (S.squint || 0) * 0.35 + (S.frown || 0) * 0.15, 0, 1)), lidBot = ry - (S.squint || 0) * 9 - S.smile * 4;
      g.save(); P(); g.ellipse(ex, ey, rx, ry, 0, 0, 7); g.fillStyle = '#fff'; g.fill(); g.clip();
      const ix = ex + S.gx * 10 + fx(4), iy = ey + S.gy * 6;
      P(); g.arc(ix, iy, 14, 0, 7); g.fillStyle = C.iris; g.fill(); P(); g.arc(ix, iy, 8, 0, 7); g.fillStyle = '#1c120c'; g.fill();
      P(); g.arc(ix + 5, iy - 5, 4.5, 0, 7); g.fillStyle = '#fff'; g.fill(); P(); g.arc(ix - 4, iy + 5, 2, 0, 7); g.fill();
      // upper lid (skin) + lower lid
      g.fillStyle = C.skin; g.fillRect(ex - 40, ey - 40, 80, 40 + lidTop);
      g.fillStyle = C.skin; g.fillRect(ex - 40, ey + lidBot, 80, 40);
      g.restore();
      // lid line
      g.strokeStyle = C.line; g.lineWidth = 5; g.lineCap = 'round';
      P(); if (S.blink > 0.85) { g.moveTo(ex - rx, ey + 2); g.quadraticCurveTo(ex, ey + 10, ex + rx, ey + 2) } else { g.ellipse(ex, ey, rx, ry, 0, Math.PI * 1.08, Math.PI * 1.92) } g.stroke();
      // brows: bushy white strands; raise + frown (inner end down) + worry (inner end up)
      const raise = s < 0 ? S.brL : S.brR, by = 778 - raise * 16, inner = (S.frown || 0) * 14 - (S.worry || 0) * 14;
      g.save(); g.translate(ex, by); g.rotate(s * (inner * 0.012));
      for (let k = 0; k < 7; k++) { P(); const o = (k - 3) * 2.2; g.moveTo(-s * 52 + o, 6 - inner * (s < 0 ? 0 : 0)); g.quadraticCurveTo(0, -20 + o, s * 52 + o, 4); g.lineWidth = 9 - Math.abs(k - 3); g.strokeStyle = k % 2 ? '#f4f4f6' : '#dfe2e8'; g.stroke() }
      g.restore();
    }
  }
  function glasses(S, fx) {
    const off = fx(36);
    g.save(); g.lineWidth = 9; g.strokeStyle = C.frame;
    for (const s of [-1, 1]) {
      const cx = 540 + s * 85 + off, r = 58 * (1 - 0.1 * s * S.turn);
      P(); g.ellipse(cx, 832, r, 58, 0, 0, 7); g.fillStyle = 'rgba(190,220,255,.10)'; g.fill(); g.stroke();
      // glare
      g.save(); P(); g.ellipse(cx, 832, r - 5, 53, 0, 0, 7); g.clip(); g.fillStyle = 'rgba(255,255,255,.38)'; P(); g.moveTo(cx - 50, 800); g.lineTo(cx - 20, 790); g.lineTo(cx - 62, 860); g.lineTo(cx - 70, 850); g.closePath(); g.fill();
      g.fillStyle = 'rgba(255,255,255,.22)'; P(); g.moveTo(cx - 8, 788); g.lineTo(cx + 4, 786); g.lineTo(cx - 40, 870); g.lineTo(cx - 50, 868); g.closePath(); g.fill(); g.restore();
      // temples
      P(); g.moveTo(cx + s * r, 826); g.lineTo(540 + s * 205 + fx(-12), 812); g.stroke();
    }
    P(); g.moveTo(540 - 27 + off, 826); g.quadraticCurveTo(540 + off, 810, 540 + 27 + off, 826); g.stroke();
    g.restore();
  }
  function cap(S, fx) {
    const o = fx(6);
    g.save(); g.translate(o, 0);
    const top = () => { P(); g.moveTo(316, 704); g.bezierCurveTo(316, 560, 420, 496, 560, 496); g.bezierCurveTo(704, 496, 784, 566, 776, 694); g.bezierCurveTo(700, 662, 420, 652, 316, 704); g.closePath() };
    shaded(top, C.cap, [C.capS, () => { g.ellipse(720, 640, 140, 160, 0, 0, 7) }], [C.capH, () => { g.ellipse(470, 560, 120, 40, -0.25, 0, 7) }], 7);
    g.strokeStyle = 'rgba(40,30,20,.45)'; g.lineWidth = 4; g.setLineDash([10, 9]); P(); g.moveTo(560, 500); g.bezierCurveTo(600, 540, 640, 600, 650, 668); g.stroke(); P(); g.moveTo(560, 500); g.bezierCurveTo(500, 540, 460, 600, 452, 664); g.stroke(); g.setLineDash([]);
    P(); g.arc(560, 502, 10, 0, 7); fillLine(C.capS, 4);
    // brim + its shadow on the forehead
    g.fillStyle = 'rgba(120,60,40,.25)'; P(); g.moveTo(340, 728); g.quadraticCurveTo(540, 690, 760, 724); g.quadraticCurveTo(540, 740, 340, 748); g.closePath(); g.fill();
    const brim = () => { P(); g.moveTo(330, 690); g.bezierCurveTo(420, 640, 700, 640, 772, 680); g.bezierCurveTo(804, 700, 794, 726, 762, 722); g.bezierCurveTo(660, 692, 430, 692, 346, 730); g.bezierCurveTo(312, 742, 302, 710, 330, 690); g.closePath() };
    shaded(brim, '#43372b', null, [C.capH, () => { g.ellipse(500, 668, 140, 8, -0.05, 0, 7) }], 6);
    g.restore();
  }
  function beard(S, fx, jaw) {
    const o = fx(16), sway = Math.sin(S.t * 1.3) * 3;
    const b = () => {
      P(); g.moveTo(330 + o, 880);
      // fluffy outline: bumps along the bottom, chin drops with the jaw
      const pts = [[338, 1000], [370, 1110], [420, 1190], [480, 1245], [540, 1268], [600, 1245], [660, 1190], [710, 1110], [742, 1000]];
      let px = 330 + o, py = 880;
      for (let k = 0; k < pts.length; k++) {
        const [x, y] = pts[k], dy = y > 1000 ? jaw * (0.5 + 0.5 * (1 - Math.abs(x - 540) / 210)) : jaw * 0.2, nx = x + o + sway * (y - 900) / 360, ny = y + dy;
        const mx = (px + nx) / 2, my = (py + ny) / 2, nrm = 16;
        const dx = nx - px, dyy = ny - py, L = Math.hypot(dx, dyy) || 1;
        g.quadraticCurveTo(mx - dyy / L * nrm * -1, my + dx / L * nrm, nx, ny); px = nx; py = ny;
      }
      g.quadraticCurveTo(752 + o, 930, 750 + o, 880);
      g.bezierCurveTo(700 + o, 1030 + jaw * 0.3, 640 + o, 1068 + jaw * 0.6, 540 + o, 1068 + jaw * 0.6);
      g.bezierCurveTo(440 + o, 1068 + jaw * 0.6, 380 + o, 1030 + jaw * 0.3, 330 + o, 880); g.closePath();
    };
    shaded(b, C.beard, [C.beardS, () => { g.ellipse(700 + o, 1150 + jaw, 120, 220, -0.2, 0, 7); g.ellipse(540 + o, 1290 + jaw, 220, 60, 0, 0, 7) }], [C.beardH, () => { g.ellipse(420 + o, 1000, 40, 90, 0.4, 0, 7) }], 6);
    // hair strands
    g.save(); b(); g.clip(); g.strokeStyle = 'rgba(160,170,190,.5)'; g.lineWidth = 3.5; g.lineCap = 'round';
    for (let k = 0; k < 16; k++) { const x = 360 + k * 24 + o, y = 1080 + hash(k) * 90 + jaw * 0.5; P(); g.moveTo(x, y); g.quadraticCurveTo(x + 6 + sway, y + 40, x + 2, y + 80 + hash(k + 9) * 40); g.stroke() }
    g.restore();
  }
  // viseme shapes: [width, open, roundness]
  const VIS = { X: [70, 0, 0], M: [76, 0, 0], A: [92, 1, 0.1], E: [100, 0.55, 0], I: [86, 0.4, 0], O: [62, 0.9, 1], U: [46, 0.55, 1], F: [80, 0.25, 0], L: [80, 0.6, 0.2], S: [90, 0.3, 0] };
  function mouth(S, fx, jaw) {
    const v = VIS[S.vis] || VIS.X, mx = 540 + fx(34), my = 1030 + jaw * 0.35, w = lerp(v[0], v[0] * 0.85, S.open * 0.2) * (1 + S.smile * 0.15), h = 8 + v[1] * S.open * 70, rnd = v[2];
    if (h < 11 || S.vis === 'M') { // closed: smile/frown line
      g.strokeStyle = '#8f4a3c'; g.lineWidth = 9; g.lineCap = 'round'; P(); g.moveTo(mx - w / 2, my - S.smile * 6); g.quadraticCurveTo(mx, my + 16 * S.smile + 4, mx + w / 2, my - S.smile * 6); g.stroke(); return;
    }
    const sh = () => { P(); const ww = w / 2, cy = my + h / 2 - 6; if (rnd > 0.5) { g.ellipse(mx, cy, ww * 0.75, h / 2, 0, 0, 7) } else { g.moveTo(mx - ww, my - S.smile * 6); g.quadraticCurveTo(mx, my - 8 - S.smile * 2, mx + ww, my - S.smile * 6); g.quadraticCurveTo(mx + ww * 0.7, my + h, mx, my + h); g.quadraticCurveTo(mx - ww * 0.7, my + h, mx - ww, my - S.smile * 6); g.closePath() } };
    g.save(); sh(); g.fillStyle = C.mouth; g.fill(); g.clip();
    if (S.vis !== 'U' && S.vis !== 'O') { g.fillStyle = C.teeth; g.fillRect(mx - w / 2, my - 14, w, 14 + (S.vis === 'F' ? 8 : 0)) }
    P(); g.ellipse(mx, my + h, w * 0.32, h * 0.34, 0, 0, 7); g.fillStyle = C.tongue; g.fill();
    g.restore(); g.save(); sh(); g.lineWidth = 6; g.strokeStyle = '#4a1a14'; g.stroke(); g.restore();
  }
  function mustache(S, fx, jaw) {
    const o = fx(38), lift = S.open * 6 + S.smile * 6, wig = Math.sin(S.t * 9) * S.open * 3;
    const m = () => { P(); g.moveTo(420 + o, 992 - lift); g.bezierCurveTo(455 + o, 946 - lift, 520 + o, 950, 540 + o, 972); g.bezierCurveTo(560 + o, 950, 625 + o, 946 - lift, 660 + o, 992 - lift);
      g.bezierCurveTo(640 + o, 1016 - lift + wig, 590 + o, 1018, 540 + o, 1000); g.bezierCurveTo(490 + o, 1018, 440 + o, 1016 - lift - wig, 420 + o, 992 - lift); g.closePath() };
    shaded(m, '#f7f7f9', [C.beardS, () => { g.ellipse(540 + o, 1020, 140, 18, 0, 0, 7) }], null, 5);
    g.save(); m(); g.clip(); g.strokeStyle = 'rgba(170,178,195,.55)'; g.lineWidth = 3;
    for (let k = 0; k < 10; k++) { const x = 445 + k * 21 + o; P(); g.moveTo(x, 975 - lift); g.lineTo(x + (x < 540 + o ? -8 : 8), 1005); g.stroke() } g.restore();
  }

  /* ---------- arms ---------- */
  function ik(sx, sy, hx, hy, a, b, bend) {
    let dx = hx - sx, dy = hy - sy, d = Math.hypot(dx, dy); const dm = Math.min(d, a + b - 1); if (d > dm) { hx = sx + dx / d * dm; hy = sy + dy / d * dm; d = dm }
    const ca = cl((a * a + d * d - b * b) / (2 * a * d), -1, 1), base = Math.atan2(hy - sy, hx - sx);
    // two possible elbows: keep the one that hangs lower and outside (natural)
    const e1 = [sx + Math.cos(base + Math.acos(ca)) * a, sy + Math.sin(base + Math.acos(ca)) * a], e2 = [sx + Math.cos(base - Math.acos(ca)) * a, sy + Math.sin(base - Math.acos(ca)) * a];
    const sc = e => e[1] + bend * (e[0] - 540) * 0.6;
    const e = sc(e1) > sc(e2) ? e1 : e2; return [e[0], e[1], hx, hy];
  }
  function limb(x1, y1, x2, y2, w1, w2, col, shadeCol) {
    const a = Math.atan2(y2 - y1, x2 - x1), nx = -Math.sin(a), ny = Math.cos(a);
    const path = () => { P(); g.moveTo(x1 + nx * w1, y1 + ny * w1); g.lineTo(x2 + nx * w2, y2 + ny * w2); g.arc(x2, y2, w2, a + Math.PI / 2, a - Math.PI / 2, true); g.lineTo(x1 - nx * w1, y1 - ny * w1); g.arc(x1, y1, w1, a - Math.PI / 2, a + Math.PI / 2, true); g.closePath() };
    shaded(path, col, [shadeCol, () => { g.moveTo(x1 + nx * w1 * 0.2, y1 + ny * w1 * 0.2); g.lineTo(x2 + nx * w2 * 0.2, y2 + ny * w2 * 0.2); g.lineTo(x2 + nx * w2 * 1.2, y2 + ny * w2 * 1.2); g.lineTo(x1 + nx * w1 * 1.2, y1 + ny * w1 * 1.2); g.closePath() }], null, 6);
  }
  function hand(x, y, ang, pose, s, k) {
    g.save(); g.translate(x, y); g.rotate(ang); g.scale(1, s); // s = -1 mirrors for the other hand
    const sk = (f) => { f(); fillLine(C.skin, 5) };
    if (pose === 'open') {
      for (let f = 0; f < 4; f++) { const a = -0.42 + f * 0.26; g.save(); g.rotate(a); P(); g.roundRect(40, -11, 78 - Math.abs(f - 1.5) * 10, 22, 11); fillLine(C.skin, 5); g.restore() }
      g.save(); g.rotate(1.05); P(); g.roundRect(22, -12, 56, 24, 12); fillLine(C.skin, 5); g.restore();
      sk(() => { P(); g.ellipse(26, 0, 46, 42, 0, 0, 7) });
      g.strokeStyle = 'rgba(160,90,60,.5)'; g.lineWidth = 3; P(); g.moveTo(10, -10); g.quadraticCurveTo(30, 6, 46, -4); g.stroke();
    } else if (pose === 'count') {
      const n = cl(k || 1, 1, 5);
      for (let f = 0; f < 4; f++) { const up = f < n - (n === 5 ? 1 : 0); g.save(); g.rotate(-0.35 + f * 0.24); P(); if (up) g.roundRect(36, -11, 74 - Math.abs(f - 1.5) * 8, 22, 11); else g.roundRect(30, -12, 34, 24, 12); fillLine(C.skin, 5); g.restore() }
      g.save(); g.rotate(n === 5 ? 1.05 : 0.7); P(); g.roundRect(18, -12, n === 5 ? 56 : 36, 24, 12); fillLine(C.skin, 5); g.restore();
      sk(() => { P(); g.ellipse(24, 0, 44, 40, 0, 0, 7) });
    } else { // fist / point
      sk(() => { P(); g.roundRect(-8, -40, 78, 80, 26) });
      g.strokeStyle = 'rgba(160,90,60,.55)'; g.lineWidth = 3.5; for (let f = 0; f < 3; f++) { P(); g.moveTo(52, -22 + f * 18); g.lineTo(68, -22 + f * 18); g.stroke() }
      if (pose === 'point') { P(); g.roundRect(56, -40, 92, 24, 12); fillLine(C.skin, 5); P(); g.ellipse(140, -28, 7, 8, 0, 0, 7); g.fillStyle = '#f7d8c4'; g.fill() }
      P(); g.roundRect(4, -54, 46, 24, 12); fillLine(C.skin, 5);
    }
    g.restore();
  }
  // arm poses: hand target in art space + hand pose + wrist angle (deg)
  const POSE = {
    rest: { L: [410, 1445, 'fist', 10], R: [670, 1445, 'fist', 170] },
    explainR: { L: [410, 1445, 'fist', 10], R: [840, 1290, 'open', -75] },
    explainL: { L: [240, 1290, 'open', -105], R: [670, 1445, 'fist', 170] },
    both: { L: [220, 1310, 'open', -120], R: [860, 1310, 'open', -60] },
    point: { L: [410, 1445, 'fist', 10], R: [830, 1120, 'point', -90] },
    count: { L: [410, 1445, 'fist', 10], R: [820, 1250, 'count', -85] },
    you: { L: [410, 1445, 'fist', 10], R: [700, 1330, 'point', 40] },
    side: { L: [170, 1260, 'point', -175], R: [670, 1445, 'fist', 170] }
  };
  function armGeo(S, side) {
    const A = S.arms, p0 = POSE[A.from][side], p1 = POSE[A.to][side], k = A.k;
    const s = side === 'L' ? -1 : 1, shx = 540 + s * 235 + S.lean * 40, shy = 1320;
    const hx = lerp(p0[0], p1[0], k) + Math.sin(S.t * 3.1 + s) * 6 * S.talk, hy = lerp(p0[1], p1[1], k) + Math.sin(S.t * 5.3 + s * 2) * 7 * S.talk;
    const [ex, ey] = ik(shx, shy, hx, hy, 235, 215, s > 0 ? 1 : -1);
    return { s, shx, shy, hx, hy, ex, ey, pose: k > 0.5 ? p1[2] : p0[2], wa: lerp(p0[3], p1[3], k) * Math.PI / 180, n: A.n };
  }
  function upperArms(S) { for (const side of ['L', 'R']) { const a = armGeo(S, side); limb(a.shx, a.shy, a.ex, a.ey, 58, 48, C.vest, C.vestS) } }
  function arms(S) {
    for (const side of ['L', 'R']) {
      const { s, hx, hy, ex, ey, pose, wa, n } = armGeo(S, side);
      limb(ex, ey, hx, hy, 48, 38, C.vest, C.vestS);
      const a = Math.atan2(hy - ey, hx - ex); g.save(); g.translate(hx, hy); g.rotate(a); P(); g.roundRect(-14, -40, 24, 80, 8); fillLine(C.shirt, 5); g.restore();
      g.save(); g.translate(hx, hy); g.scale(1.3, 1.3); hand(Math.cos(wa) * 6, Math.sin(wa) * 6, wa, pose, s < 0 && pose !== 'point' ? -1 : 1, n); g.restore();
    }
  }
  function armsOld(S) {
    const A = S.arms;
    for (const side of ['L', 'R']) {
      const p0 = POSE[A.from][side], p1 = POSE[A.to][side], k = A.k;
      const s = side === 'L' ? -1 : 1, shx = 540 + s * 225 + S.lean * 40, shy = 1340;
      const hx = lerp(p0[0], p1[0], k) + Math.sin(S.t * 3.1 + s) * 6 * S.talk, hy = lerp(p0[1], p1[1], k) + Math.sin(S.t * 5.3 + s * 2) * 7 * S.talk;
      const pose = k > 0.5 ? p1[2] : p0[2], wa = lerp(p0[3], p1[3], k) * Math.PI / 180;
      const [ex, ey] = ik(shx, shy, hx, hy, 210, 200, s > 0 ? -1 : 1);
      limb(shx, shy, ex, ey, 52, 44, C.vest, C.vestS); limb(ex, ey, hx, hy, 44, 36, C.vest, C.vestS);
      // shirt cuff
      const a = Math.atan2(hy - ey, hx - ex); g.save(); g.translate(hx, hy); g.rotate(a); P(); g.roundRect(-14, -38, 22, 76, 8); fillLine(C.shirt, 5); g.restore();
      hand(hx + Math.cos(wa) * 6, hy + Math.sin(wa) * 6, wa, pose, s < 0 && pose !== 'point' ? -1 : 1, A.n);
    }
  }

  /* ---------- director: text + audio -> pose over time ---------- */
  const letterVis = ch => /[aăâ]/.test(ch) ? 'A' : /[e]/.test(ch) ? 'E' : /[iî]/.test(ch) ? 'I' : /o/.test(ch) ? 'O' : /u/.test(ch) ? 'U' : /[mbp]/.test(ch) ? 'M' : /[fv]/.test(ch) ? 'F' : /[lntdr]/.test(ch) ? 'L' : /[sșzțcgkjxh]/.test(ch) ? 'S' : null;
  function visAt(words, T, amp, t) {
    if (words) for (const w of words) if (T >= w.s && T < w.e) {
      const letters = String(w.w || '').toLowerCase().replace(/[^a-zăâîșț]/g, ''); if (!letters) break;
      const p = (T - w.s) / Math.max(0.05, w.e - w.s), i = Math.min(letters.length - 1, Math.floor(p * letters.length));
      for (let j = i; j < letters.length; j++) { const v = letterVis(letters[j]); if (v) return v }
    }
    if (amp < 0.06) return 'X';
    return ['A', 'E', 'O', 'A', 'I', 'L'][Math.floor(t * 9) % 6];
  }
  function gestureFor(line, i) {
    const tx = String(line && line.text || '');
    if (/intr[ăa] la examen|aten[țt]ie|chichi/i.test(tx)) return ['point'];
    if (/tem[ăa] pentru acas[ăa]/i.test(tx)) return ['you', 'both'];
    if (/\?/.test(tx)) return ['explainR', 'both'];
    if (/\d/.test(tx)) return ['count', 'explainR'];
    if (/murit|accident|tragedi|victim|deced|r[ăa]ni[țt]/i.test(tx)) return ['rest', 'explainL'];
    return [['explainR', 'explainL'], ['both', 'explainR'], ['explainL', 'side'], ['explainR', 'rest']][Math.floor(hash(i + 3) * 4)];
  }
  function moodFor(line) {
    const tx = String(line && line.text || '');
    if (/murit|accident|tragedi|victim|deced|r[ăa]ni[țt]|doliu/i.test(tx)) return { smile: -0.15, worry: 1, frown: 0, brows: -0.1 };
    if (/!|incredibil|record|uluit|[șs]oc/i.test(tx)) return { smile: 0.4, worry: 0, frown: 0, brows: 0.6 };
    if (/intr[ăa] la examen|aten[țt]ie/i.test(tx)) return { smile: 0.1, worry: 0, frown: 0.6, brows: 0.2 };
    return { smile: 0.45, worry: 0, frown: 0, brows: 0.15 };
  }
  // info: {t: abs time, lt, ld, i, line, amp, env(t)->0..1, words}
  function direct(o) {
    const t = o.t, lt = o.lt, ld = Math.max(0.8, o.ld || 3), i = o.i || 0, env = o.env || (() => o.amp || 0);
    const a0 = env(t), aP = env(t - 0.12), aS = (env(t) + env(t - 0.04) + env(t - 0.08)) / 3;
    const md = moodFor(o.line), g2 = gestureFor(o.line, i);
    // gesture timeline inside the line: rest -> g[0] -> g[1] -> rest
    const seg = [[0, 'rest'], [Math.min(0.35, ld * 0.12), g2[0]], [ld * 0.55, g2[1] || g2[0]], [Math.max(ld * 0.55 + 0.6, ld - 0.45), 'rest']];
    let from = 'rest', to = 'rest', k = 1;
    for (let s = 0; s < seg.length; s++) if (lt >= seg[s][0]) { from = s ? seg[s - 1][1] : 'rest'; to = seg[s][1]; k = back((lt - seg[s][0]) / 0.38) }
    if (o.line && o.line.rehook) { from = 'rest'; to = 'both'; k = back(lt / 0.3) }
    const n = (String(o.line && o.line.text || '').match(/\d/) || ['3'])[0] | 0;
    // blinks: every ~3–5 s, plus one at the line start
    let blink = 0; const bt = t % 4.1, bj = hash(Math.floor(t / 4.1)) * 2.4; if (Math.abs(bt - bj) < 0.09) blink = 1 - Math.abs(bt - bj) / 0.09; if (lt < 0.14 && lt > 0.02) blink = Math.max(blink, 1 - Math.abs(lt - 0.08) / 0.06);
    const look = hash(i * 7.3) > 0.7 && lt > ld * 0.4 && lt < ld * 0.6 ? 1 : 0; // short glance to the side screen
    return {
      t, open: cl(aS * 1.6, 0, 1), vis: visAt(o.words, t, a0, t), talk: cl(aS * 2, 0, 1),
      smile: md.smile * (1 - cl(aS * 1.5, 0, 0.6)), worry: md.worry, frown: md.frown,
      brL: md.brows + cl((a0 - aP) * 4, 0, 0.7) + 0.1 * Math.sin(t * 0.8), brR: md.brows + cl((a0 - aP) * 5, 0, 0.8),
      blink: cl(blink, 0, 1), squint: md.smile > 0.3 ? 0.4 : 0,
      gx: look ? -0.9 : 0.15 * Math.sin(t * 0.37), gy: 0,
      tilt: 0.05 * Math.sin(t * 0.55 + i) + (hash(i) - 0.5) * 0.08 + (look ? -0.04 : 0),
      turn: look ? -0.45 : 0.18 * Math.sin(t * 0.31 + i * 1.7),
      nod: aS * 14 + Math.sin(t * 6.2) * aS * 6, lean: 0.03 * Math.sin(t * 0.4) + (to === 'point' ? 0.03 : 0),
      breathe: (Math.sin(t * 1.6) + 1) / 2, arms: { from, to, k, n }
    };
  }

  /* ---------- tineri reporteri: BUBI și BOBO (după poze, cu acordul lor) ---------- */
  const SPEC = {
    bubi: { skin: '#eab995', skinS: '#dea883', hair: '#5b3b22', hairS: '#3e2615', hairH: '#80573a', brow: '#4a2f1c', rx: 188, ry: 252, neck: 40, wide: 0.9,
      jacket: '#f4f5f7', jacketS: '#cfd3da', jacketH: '#ffffff', under: '#121318', glasses: false, wall: 0.55, chain: true, stubble: 0,
      track: true, bandana: true, sleepy: 0.42, myopic: 1, eye: '#7c8466' },
    bobo: { skin: '#f2c8a9', skinS: '#e6b493', hair: '#d8b264', hairS: '#b08a42', hairH: '#f3d792', brow: '#7a5430', rx: 222, ry: 238, neck: 0, wide: 1.14, drop: 70,
      jacket: '#16171b', jacketS: '#08080a', jacketH: '#2b2c33', tee: true, stubble: 1, sleepy: 0.28 }
  };
  function yBody(S, sp) {
    const w = sp.wide, br = 1 + S.breathe * 0.012;
    g.save(); g.translate(540, 1300); g.rotate(S.lean * 0.6); g.scale(w * br, br); g.translate(-540, -1300);
    const torso = () => { P(); g.moveTo(150, 1960); g.bezierCurveTo(140, 1470, 300, 1262, 540, 1254); g.bezierCurveTo(780, 1262, 940, 1470, 930, 1960); g.closePath() };
    if (sp.tee) {
      shaded(torso, sp.jacket, [sp.jacketS, () => { g.ellipse(800, 1700, 220, 520, 0, 0, 7) }], [sp.jacketH, () => { g.ellipse(330, 1420, 90, 160, 0.4, 0, 7) }], 7);
      // collar
      P(); g.ellipse(540, 1262, 96, 34, 0, 0, Math.PI); g.lineWidth = 12; g.strokeStyle = '#2b2c33'; g.stroke();
      // original anime-style print: a big fierce eye + speed lines + "ボボ"
      g.save(); g.translate(540, 1560);
      g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 4; for (let k = 0; k < 14; k++) { const a = k / 14 * Math.PI * 2; P(); g.moveTo(Math.cos(a) * 120, Math.sin(a) * 80); g.lineTo(Math.cos(a) * 190, Math.sin(a) * 130); g.stroke() }
      P(); g.moveTo(-140, 0); g.quadraticCurveTo(0, -95, 140, -10); g.quadraticCurveTo(0, 70, -140, 0); g.closePath(); g.fillStyle = '#fff'; g.fill(); g.lineWidth = 9; g.strokeStyle = '#111'; g.stroke();
      P(); g.arc(10, -8, 46, 0, 7); g.fillStyle = '#e8173a'; g.fill(); P(); g.arc(10, -8, 22, 0, 7); g.fillStyle = '#111'; g.fill(); P(); g.arc(26, -24, 11, 0, 7); g.fillStyle = '#fff'; g.fill();
      P(); g.moveTo(-150, -40); g.lineTo(150, -75); g.lineWidth = 14; g.strokeStyle = '#111'; g.stroke();
      g.font = 'italic 900 58px Montserrat,"Arial Black",Arial'; g.fillStyle = '#ffd60a'; g.textAlign = 'center'; g.lineWidth = 10; g.strokeStyle = '#e8173a'; g.strokeText('BOBO-SAN', 0, 150); g.fillText('BOBO-SAN', 0, 150);
      g.restore();
    } else {
      // black puffer jacket with quilting + open zip over a dark hoodie
      shaded(torso, sp.jacket, [sp.jacketS, () => { g.ellipse(810, 1700, 220, 520, 0, 0, 7) }], [sp.jacketH, () => { g.ellipse(320, 1430, 80, 170, 0.4, 0, 7) }], 7);
      if (!sp.track) { g.save(); torso(); g.clip(); g.strokeStyle = 'rgba(255,255,255,.10)'; g.lineWidth = 5; for (let y = 1360; y < 1960; y += 72) { P(); g.moveTo(140, y); g.quadraticCurveTo(540, y + 26, 940, y); g.stroke() } g.restore() }
      P(); g.moveTo(470, 1262); g.lineTo(610, 1262); g.lineTo(590, 1960); g.lineTo(490, 1960); g.closePath(); g.fillStyle = sp.under; g.fill();
      if (sp.track) { g.save(); torso(); g.clip(); g.fillStyle = '#111'; for (const s2 of [-1, 1]) { P(); g.moveTo(540 + s2 * 150, 1262); g.quadraticCurveTo(540 + s2 * 300, 1300, 540 + s2 * 380, 1520); g.lineTo(540 + s2 * 352, 1530); g.quadraticCurveTo(540 + s2 * 280, 1320, 540 + s2 * 140, 1286); g.closePath(); g.fill() } g.restore() }
      g.strokeStyle = sp.track ? '#9aa0aa' : '#6b7080'; g.lineWidth = 4; for (const x of [478, 602]) { P(); g.moveTo(x, 1290); g.lineTo(x + (x < 540 ? 8 : -8), 1960); g.stroke() }
      // high collar
      for (const s2 of [-1, 1]) { P(); g.moveTo(540 + s2 * 70, 1180); g.quadraticCurveTo(540 + s2 * 175, 1210, 540 + s2 * 190, 1300); g.lineTo(540 + s2 * 80, 1320); g.closePath(); fillLine(sp.jacketH, 6) }
      if (sp.chain) { g.save(); for (let k = 0; k < 15; k++) { const u = k / 14, x = lerp(462, 618, u), y = 1268 + Math.sin(u * Math.PI) * 150; P(); g.ellipse(x, y, 13, 9, Math.atan2(Math.cos(u * Math.PI) * 150, 156), 0, 7); g.fillStyle = k % 2 ? '#f6d36a' : '#d9a92e'; g.fill(); g.lineWidth = 3; g.strokeStyle = '#7d5c10'; g.stroke() }
        P(); g.roundRect(518, 1408, 44, 56, 8); g.fillStyle = '#f4cd55'; g.fill(); g.lineWidth = 4; g.strokeStyle = '#7d5c10'; g.stroke(); g.font = '900 30px Montserrat,Arial'; g.fillStyle = '#7d5c10'; g.textAlign = 'center'; g.fillText('$', 540, 1446); g.restore() }
    }
    g.restore();
  }
  function yHead(S, sp) {
    const tx = S.turn, op = S.open, jaw = op * 40, fx = d => tx * d;
    g.save(); g.translate(540 + S.lean * 70, 1150 + S.nod - sp.neck + 95); g.rotate(S.tilt); g.translate(-540, -1150);
    // neck
    const nk = () => { P(); g.moveTo(475, 1060); g.lineTo(605, 1060); g.lineTo(612, 1230 + sp.neck); g.quadraticCurveTo(540, 1262 + sp.neck, 468, 1230 + sp.neck); g.closePath() };
    shaded(nk, sp.skin, [sp.skinS, () => { g.rect(450, 1050, 200, 80) }], null, 6);
    // hair behind the head
    P(); g.ellipse(540 + fx(-10), 770, sp.rx + 34, sp.ry - 40, 0, Math.PI * 0.95, Math.PI * 2.05); g.fillStyle = sp.hairS; g.fill();
    // ears
    for (const s2 of [-1, 1]) { const ex = 540 + s2 * (sp.rx - 4) + fx(-16 * s2); const ear = () => { P(); g.ellipse(ex, 880, 38, 62, s2 * 0.12, 0, 7) }; shaded(ear, sp.skin, [sp.skinS, () => { g.ellipse(ex + s2 * 8, 888, 20, 40, 0, 0, 7) }], null, 6) }
    // face
    const hx = 540 + fx(10), face = () => { P(); g.moveTo(hx - sp.rx, 820); g.bezierCurveTo(hx - sp.rx, 1010 + jaw * 0.4, hx - sp.rx * 0.5, 1108 + jaw, hx, 1112 + jaw); g.bezierCurveTo(hx + sp.rx * 0.5, 1108 + jaw, hx + sp.rx, 1010 + jaw * 0.4, hx + sp.rx, 820); g.bezierCurveTo(hx + sp.rx, 640, hx + sp.rx * 0.55, 600, hx, 600); g.bezierCurveTo(hx - sp.rx * 0.55, 600, hx - sp.rx, 640, hx - sp.rx, 820); g.closePath() };
    shaded(face, sp.skin, [sp.skinS, () => { g.ellipse(hx + sp.rx * 0.75 + fx(-30), 900, sp.rx * 0.6, 300, 0, 0, 7) }], [C.skinH, () => { g.ellipse(hx - 80, 760, 60, 36, -0.3, 0, 7) }], 7);
    // stubble (Bobo): mustache + chin strap
    if (sp.stubble) { g.save(); face(); g.clip(); g.fillStyle = 'rgba(160,110,55,.35)';
      P(); g.moveTo(hx - 75 + fx(30), 985); g.quadraticCurveTo(hx + fx(30), 960, hx + 75 + fx(30), 985); g.quadraticCurveTo(hx + fx(30), 975, hx - 75 + fx(30), 985); g.lineTo(hx - 70 + fx(30), 1000); g.quadraticCurveTo(hx + fx(30), 978, hx + 70 + fx(30), 1000); g.closePath(); g.fill();
      P(); g.moveTo(hx - sp.rx * 0.92, 960); g.bezierCurveTo(hx - sp.rx * 0.7, 1080 + jaw, hx - 40, 1115 + jaw, hx, 1115 + jaw); g.bezierCurveTo(hx + 40, 1115 + jaw, hx + sp.rx * 0.7, 1080 + jaw, hx + sp.rx * 0.92, 960); g.bezierCurveTo(hx + sp.rx * 0.6, 1050 + jaw, hx + 60, 1080 + jaw, hx, 1082 + jaw); g.bezierCurveTo(hx - 60, 1080 + jaw, hx - sp.rx * 0.6, 1050 + jaw, hx - sp.rx * 0.92, 960); g.fill();
      g.fillStyle = 'rgba(150,100,50,.55)'; for (let k = 0; k < 90; k++) { const a = hash(k) * Math.PI, r = 0.8 + hash(k + 3) * 0.2; g.fillRect(hx + Math.cos(a) * sp.rx * 0.8 * r - 1, 1000 + Math.sin(a) * 110 * r + jaw * Math.sin(a), 3, 3) } g.restore() }
    // cheeks
    g.fillStyle = 'rgba(232,120,110,.22)'; for (const s2 of [-1, 1]) { P(); g.ellipse(hx + s2 * sp.rx * 0.55 + fx(20), 930, 46, 26, 0, 0, 7); g.fill() }
    // eyes (Bubi: one eye drifts outward a little)
    for (const s2 of [-1, 1]) {
      const ex = hx + s2 * 80 + fx(26), ey = 845, rx = 31, ry = 23, wall = sp.wall ? (s2 < 0 ? -sp.wall : sp.wall * 0.2) : 0;
      const close = cl(S.blink + (sp.sleepy || 0) + (S.squint || 0) * 0.3, 0, 1), lidTop = lerp(-ry - 2, ry + 1, close), lidBot = ry - (sp.myopic ? 9 : 0);
      g.save(); P(); g.ellipse(ex, ey, rx, ry, 0, 0, 7); g.fillStyle = '#fff'; g.fill(); g.clip();
      const ix = ex + (S.gx + wall) * 10, iy = ey + S.gy * 6;
      P(); g.arc(ix, iy, 13, 0, 7); g.fillStyle = sp.eye || '#6b4424'; g.fill(); P(); g.arc(ix, iy, sp.myopic ? 5 : 7, 0, 7); g.fillStyle = '#1c120c'; g.fill(); P(); g.arc(ix + 4, iy - 5, sp.myopic ? 2.5 : 4, 0, 7); g.fillStyle = 'rgba(255,255,255,.8)'; g.fill();
      g.fillStyle = sp.skin; g.fillRect(ex - 40, ey - 40, 80, 40 + lidTop); g.fillRect(ex - 40, ey + lidBot, 80, 40); g.restore();
      if (sp.myopic) { g.strokeStyle = 'rgba(150,90,60,.55)'; g.lineWidth = 4; P(); g.moveTo(ex - rx + 4, ey + lidBot + 3); g.quadraticCurveTo(ex, ey + lidBot - 4, ex + rx - 4, ey + lidBot + 3); g.stroke(); g.lineWidth = 3; P(); g.moveTo(ex + s2 * (rx + 2), ey - 4); g.lineTo(ex + s2 * (rx + 14), ey - 8); g.stroke() }
      g.strokeStyle = C.line; g.lineWidth = 6; P(); g.moveTo(ex - rx - 2, ey + Math.max(-4, lidTop * 0.6)); g.quadraticCurveTo(ex, ey + lidTop - 6, ex + rx + 2, ey + Math.max(-4, lidTop * 0.6)); g.stroke();
      const by = 790 - (s2 < 0 ? S.brL : S.brR) * 15, inner = (S.frown || 0) * 12 - (S.worry || 0) * 12;
      g.save(); g.translate(ex, by); g.rotate(s2 * inner * 0.012); P(); g.moveTo(-s2 * -50, 6); g.quadraticCurveTo(0, -14, s2 * 50, 2); g.lineWidth = 15; g.strokeStyle = sp.brow; g.stroke(); g.restore();
    }
    // nose
    const nx = hx + fx(38); const nose = () => { P(); g.moveTo(nx - 4, 860); g.bezierCurveTo(nx - 26, 920, nx - 40, 955, nx - 14, 965); g.bezierCurveTo(nx + 6, 972, nx + 30, 964, nx + 32, 946); g.bezierCurveTo(nx + 24, 915, nx + 10, 885, nx + 6, 860); g.closePath() };
    shaded(nose, sp.skin, [sp.skinS, () => { g.ellipse(nx + 22, 935, 18, 34, 0, 0, 7) }], null, 5);
    // mouth (same viseme engine)
    g.save(); g.translate(0, 0); mouth(S, fx, jaw * 0.7); g.restore();
    // glasses (myopia)
    if (sp.glasses) { g.save(); g.lineWidth = 7; g.strokeStyle = '#111'; for (const s2 of [-1, 1]) { const cx = hx + s2 * 78 + fx(30); P(); g.roundRect(cx - 52, 808, 104, 74, 18); g.fillStyle = 'rgba(200,225,255,.12)'; g.fill(); g.stroke(); g.fillStyle = 'rgba(255,255,255,.3)'; P(); g.moveTo(cx - 40, 818); g.lineTo(cx - 22, 818); g.lineTo(cx - 44, 860); g.lineTo(cx - 48, 850); g.closePath(); g.fill(); P(); g.moveTo(cx + s2 * 52, 830); g.lineTo(hx + s2 * (sp.rx - 4) + fx(-10), 820); g.stroke() } P(); g.moveTo(hx - 26 + fx(30), 836); g.quadraticCurveTo(hx + fx(30), 826, hx + 26 + fx(30), 836); g.stroke(); g.restore() }
    // front hair
    yHair(S, sp, hx, fx);
    if (sp.bandana) bandana(S, sp, hx, fx);
    g.restore();
  }
  function yHair(S, sp, hx, fx) {
    const sw = Math.sin(S.t * 1.7) * 4 + S.turn * 10;
    if (sp.tee) { // Bobo: straight blond hair, middle part, long curtains
      for (const s2 of [-1, 1]) {
        const h = () => { P(); g.moveTo(hx + fx(4), 606); g.bezierCurveTo(hx + s2 * 140, 590, hx + s2 * (sp.rx + 40), 640, hx + s2 * (sp.rx + 36), 790); g.lineTo(hx + s2 * (sp.rx + 20) + sw, 900);
          g.bezierCurveTo(hx + s2 * (sp.rx - 30), 860, hx + s2 * (sp.rx - 60), 800, hx + s2 * 120 + sw, 820); g.bezierCurveTo(hx + s2 * 80, 760, hx + s2 * 30, 700, hx + fx(4), 640); g.closePath() };
        shaded(h, sp.hair, [sp.hairS, () => { g.ellipse(hx + s2 * (sp.rx + 10), 800, 40, 110, 0, 0, 7) }], [sp.hairH, () => { g.ellipse(hx + s2 * 90, 650, 70, 18, s2 * 0.3, 0, 7) }], 6);
        g.save(); h(); g.clip(); g.strokeStyle = 'rgba(140,100,40,.45)'; g.lineWidth = 3; for (let k = 0; k < 9; k++) { P(); g.moveTo(hx + s2 * (20 + k * 22), 620); g.quadraticCurveTo(hx + s2 * (90 + k * 20), 700, hx + s2 * (110 + k * 16) + sw, 860); g.stroke() } g.restore();
      }
      g.strokeStyle = sp.hair; g.lineWidth = 5; for (let k = 0; k < 7; k++) { const x0 = hx - 100 + k * 33; P(); g.moveTo(x0, 640); g.quadraticCurveTo(x0 + (k - 3) * 10, 600 - hash(k) * 14, x0 + (k - 3) * 22 + sw, 612 + hash(k + 2) * 18); g.stroke() }
      // a few loose strands (photo: messy fringe)
      g.strokeStyle = sp.hairS; g.lineWidth = 4; for (let k = 0; k < 5; k++) { P(); const x = hx - 60 + k * 30; g.moveTo(x, 640); g.quadraticCurveTo(x + 10 + sw, 720, x - 8 + sw, 790 + hash(k) * 30); g.stroke() }
    } else { // Bubi: messy brown mop, fringe down to the brows
      const h = () => { P(); g.moveTo(hx - sp.rx - 30, 830); g.bezierCurveTo(hx - sp.rx - 50, 600, hx - 100, 520, hx + 20, 530); g.bezierCurveTo(hx + 160, 535, hx + sp.rx + 50, 610, hx + sp.rx + 30, 830);
        g.quadraticCurveTo(hx + sp.rx + 60, 880, hx + sp.rx + 8, 900); g.lineTo(hx + sp.rx - 6, 800);
        for (let k = 0; k <= 12; k++) { const x = hx + sp.rx - 10 - k * (2 * sp.rx - 20) / 12, tip = k % 2 === 0; const y = tip ? 800 + hash(k) * 28 + sw * 0.5 : 728 + hash(k + 5) * 20; g.quadraticCurveTo(x + 14, tip ? y - 30 : y + 26, x, y) }
        g.lineTo(hx - sp.rx - 8, 900); g.quadraticCurveTo(hx - sp.rx - 62, 880, hx - sp.rx - 30, 830); g.closePath() };
      shaded(h, sp.hair, [sp.hairS, () => { g.ellipse(hx + 150, 720, 120, 120, 0, 0, 7) }], [sp.hairH, () => { g.ellipse(hx - 60, 590, 110, 30, -0.2, 0, 7) }], 6);
      g.save(); h(); g.clip(); g.strokeStyle = 'rgba(30,18,8,.45)'; g.lineWidth = 4; for (let k = 0; k < 12; k++) { const x = hx - 170 + k * 30; P(); g.moveTo(x, 560); g.quadraticCurveTo(x + 30 + sw, 660, x + 10 + sw, 780); g.stroke() } g.restore();
    }
  }
  function bandana(S, sp, hx, fx) {
    const sw = Math.sin(S.t * 2.2) * 5, o = fx(6);
    const band = () => { P(); g.moveTo(hx - sp.rx - 34 + o, 720); g.bezierCurveTo(hx - sp.rx - 30 + o, 520, hx - 90 + o, 470, hx + 10 + o, 472); g.bezierCurveTo(hx + 140 + o, 474, hx + sp.rx + 40 + o, 540, hx + sp.rx + 36 + o, 712);
      g.bezierCurveTo(hx + 120 + o, 672, hx - 120 + o, 672, hx - sp.rx - 34 + o, 720); g.closePath() };
    shaded(band, '#22356b', [ '#16234a', () => { g.ellipse(hx + 160 + o, 640, 110, 140, 0, 0, 7) }], ['#33498a', () => { g.ellipse(hx - 70 + o, 540, 120, 32, -0.25, 0, 7) }], 7);
    g.save(); band(); g.clip(); g.fillStyle = 'rgba(255,255,255,.75)'; g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 3;
    for (let k = 0; k < 26; k++) { const x = hx - 200 + hash(k) * 400 + o, y = 490 + hash(k + 40) * 200; if (k % 3) { P(); g.arc(x, y, 4, 0, 7); g.fill() } else { P(); g.moveTo(x, y); g.bezierCurveTo(x + 14, y - 16, x + 26, y + 2, x + 12, y + 12); g.quadraticCurveTo(x + 2, y + 16, x, y); g.stroke() } }
    g.restore();
    // knot + tails on his left side
    const kx = hx - sp.rx - 20 + o, ky = 690;
    for (const [a, l] of [[2.5, 120], [2.1, 100]]) { P(); g.moveTo(kx, ky); g.quadraticCurveTo(kx + Math.cos(a) * l * 0.5 + sw, ky + Math.sin(a) * l * 0.5, kx + Math.cos(a) * l + sw * 1.5, ky + Math.sin(a) * l + 20); g.lineTo(kx + Math.cos(a) * l + 26 + sw * 1.5, ky + Math.sin(a) * l + 26); g.quadraticCurveTo(kx + 20, ky + 30, kx + 14, ky + 10); g.closePath(); fillLine('#22356b', 5) }
    P(); g.ellipse(kx, ky, 26, 20, 0.4, 0, 7); fillLine('#2a3f7a', 5);
  }
  // reporter mic in the right hand
  function mic(S, x, y) {
    g.save(); g.translate(x, y); g.rotate(-0.25);
    P(); g.roundRect(-14, -10, 28, 150, 10); fillLine('#22252c', 5);
    P(); g.roundRect(-34, -20, 68, 46, 8); fillLine('#e8173a', 5); g.font = '900 20px Montserrat,Arial'; g.fillStyle = '#fff'; g.textAlign = 'center'; g.fillText("MOȘU'", 0, 10);
    P(); g.arc(0, -52, 40, 0, 7); fillLine('#2d3038', 5); g.fillStyle = 'rgba(255,255,255,.18)'; P(); g.arc(-12, -64, 14, 0, 7); g.fill();
    g.restore();
  }
  function drawYoung(ctx, S, who) {
    const sp = SPEC[who]; g = ctx; g.save(); g.lineCap = 'round';
    if (sp.drop) g.translate(0, sp.drop);
    // arms reuse the skeleton; sleeves in the outfit colour, forearms bare for the T-shirt
    const VC = C.vest, VS = C.vestS; C.vest = sp.jacket; C.vestS = sp.jacketS;
    const A0 = S.arms; S.arms = Object.assign({}, A0, { from: A0.from === 'point' ? 'point' : A0.from, to: A0.to });
    const shx = 540 + 235 * sp.wide, shy = 1320, hx = 640 + Math.sin(S.t * 2.3) * 5, hy = 1150 + S.nod * 0.5 - sp.neck * 0.5;
    const [ex, ey] = ik(shx, shy, hx, hy, 235, 215, 0.15), L = armGeo(S, 'L');
    limb(L.shx, L.shy, L.ex, L.ey, 58, 48, sp.jacket, sp.jacketS); limb(shx, shy, ex, ey, 58, 48, sp.jacket, sp.jacketS);
    yBody(S, sp); yHead(S, sp);
    // left arm gestures, right hand holds the mic close to the chin
    limb(L.ex, L.ey, L.hx, L.hy, 46, 36, sp.tee ? sp.skin : sp.jacket, sp.tee ? sp.skinS : sp.jacketS);
    g.save(); g.translate(L.hx, L.hy); g.scale(1.3, 1.3); hand(0, 0, L.wa, L.pose, L.pose !== 'point' ? -1 : 1, L.n); g.restore();
    limb(ex, ey, hx, hy, 46, 36, sp.tee ? sp.skin : sp.jacket, sp.tee ? sp.skinS : sp.jacketS);
    mic(S, hx + 30, hy - 40); g.save(); g.translate(hx, hy); g.scale(1.3, 1.3); hand(0, 0, -1.9, 'fist', 1); g.restore();
    C.vest = VC; C.vestS = VS; S.arms = A0; g.restore();
  }
  function draw(ctx, S) {
    g = ctx; g.save(); g.lineCap = 'round';
    upperArms(S); body(S); neck(S); bowtie(S); head(S); arms(S);
    g.restore();
  }
  window.MosuRig = { draw, drawYoung, direct, POSE, SPEC };
})();
