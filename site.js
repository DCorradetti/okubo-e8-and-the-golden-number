{
  const $ = s => document.querySelector(s), all = s => [...document.querySelectorAll(s)];
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const GOLD = '#F6C667', SURF = '#A9D6F5';

  function fit(c) {
    const r = c.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2);
    const w = Math.round(r.width * d), h = Math.round(r.height * d);
    if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
    const g = c.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, r.width, r.height);
    return [g, r.width, r.height];
  }
  // The 240 roots of E8 seen by the golden projection: the 120 icosians and the same 120 divided by the golden number
  const cell = $('#cell');
  if (cell) {
    const f = (1 + Math.sqrt(5)) / 2, U = [];
    for (let i = 0; i < 4; i++) for (const s of [2, -2]) { const v = [0, 0, 0, 0]; v[i] = s; U.push(v); }
    for (let m = 0; m < 16; m++) U.push([0, 1, 2, 3].map(i => m >> i & 1 ? 1 : -1));
    const even = [];
    (function go(p) { if (p.length === 4) { let k = 0; for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) if (p[i] > p[j]) k++; if (k % 2 === 0) even.push(p); return; } for (let i = 0; i < 4; i++) if (!p.includes(i)) go([...p, i]); })([]);
    for (const p of even) for (let m = 0; m < 8; m++) { const b = [m & 1 ? f : -f, m & 2 ? 1 : -1, m & 4 ? 1 / f : -1 / f, 0]; U.push(p.map(i => b[i])); }
    for (const v of U) for (let i = 0; i < 4; i++) v[i] /= 2;
    const near = []; U.forEach((p, i) => U.forEach((q, j) => { if (i < j && Math.abs(p[0] * q[0] + p[1] * q[1] + p[2] * q[2] + p[3] * q[3] - f / 2) < 1e-6) near.push([i, j]); }));
    let R = [[1, 0, 0, 0], [0, 1, 0, 0], [0, 0, 1, 0], [0, 0, 0, 1]], drag = null, seen = true;
    const spin = (i, j, a) => { const c = Math.cos(a), s = Math.sin(a), x = R[i], y = R[j]; R[i] = x.map((v, k) => c * v - s * y[k]); R[j] = y.map((v, k) => s * x[k] + c * v); };
    spin(0, 2, .5); spin(1, 3, .35); spin(0, 3, .3); spin(1, 2, .8);
    const draw = () => {
      const [g, w, h] = fit(cell), cx = w / 2, cy = h / 2, r = Math.min(w, h) * .46;
      const Q = U.map(v => R.slice(0, 3).map(e => e[0] * v[0] + e[1] * v[1] + e[2] * v[2] + e[3] * v[3]));
      for (const [k, col, dot, al] of [[1, SURF, '#ffffff', .24], [1 / f, GOLD, GOLD, .4]]) {
        const X = Q.map(p => [cx + r * k * p[0], cy - r * k * p[1], p[2]]);
        g.strokeStyle = col; g.lineWidth = .8;
        for (const back of [true, false]) { g.globalAlpha = back ? al * .45 : al; g.beginPath(); for (const [i, j] of near) if ((X[i][2] + X[j][2] < 0) === back) { g.moveTo(X[i][0], X[i][1]); g.lineTo(X[j][0], X[j][1]); } g.stroke(); }
        g.fillStyle = dot; for (const p of X) { g.globalAlpha = p[2] < 0 ? .55 : 1; g.beginPath(); g.arc(p[0], p[1], p[2] < 0 ? 1.7 : 2.6, 0, 7); g.fill(); }
      }
      g.globalAlpha = 1;
    };
    const step = () => { if (seen && !drag && !still) { spin(0, 2, .0022); spin(1, 3, .0014); draw(); } requestAnimationFrame(step); };
    cell.addEventListener('pointerdown', e => { drag = [e.clientX, e.clientY]; cell.setPointerCapture(e.pointerId); });
    cell.addEventListener('pointermove', e => { if (!drag) return; spin(0, 2, -(e.clientX - drag[0]) * .007); spin(1, 3, (e.clientY - drag[1]) * .007); drag = [e.clientX, e.clientY]; draw(); });
    for (const t of ['pointerup', 'pointercancel']) cell.addEventListener(t, () => { drag = null; });
    new IntersectionObserver(x => { seen = x[0].isIntersecting; }).observe(cell);
    new ResizeObserver(draw).observe(cell); draw(); step();
  }

  // Chapter 13: a choice of the nine points
  const nine = $('#nine');
  if (nine) {
    const on = new Set([0, 2, 4, 6, 8]), B = [];
    const lines = []; for (let a = 0; a < 9; a++) for (let b = a + 1; b < 9; b++) for (let c = b + 1; c < 9; c++) if ((a % 3 + b % 3 + c % 3) % 3 === 0 && ((a / 3 | 0) + (b / 3 | 0) + (c / 3 | 0)) % 3 === 0) lines.push([a, b, c]);
    const RING = {
      1: ['Nothing new', 'One point gives only the numbers 1 and −1.', ''],
      3: ['The Eisenstein integers', 'The square of the operator is −3, and E8 becomes a lattice over the integers of the equilateral triangle.', 'There are 84 choices of three points.'],
      5: ['The golden integers', 'The square of the operator is 5, and one half of one plus the operator multiplies the points of E8 by the golden number.', ''],
      7: ['The integers of √−7', 'The square of the operator is −7, and E8 becomes a lattice over the integers of a field with a negative number under the root.', 'There are 36 choices of seven points.'],
      9: ['Nothing new', 'Nine is already a square. The operator is only 3 or −3.', '']
    };
    const e8 = s => s.replaceAll('E8', '<i>E</i><sub>8</sub>');
    const show = () => {
      const k = on.size, rest = [...Array(9).keys()].filter(i => !on.has(i)), ln = k === 5 && lines.find(l => l.every(i => rest.includes(i)));
      B.forEach((b, i) => { b.setAttribute('aria-pressed', on.has(i)); b.classList.toggle('rest', !!ln && ln.includes(i)); });
      const r = RING[k] || (k ? ['An even number does not work', 'The construction needs an odd number of points. Add a point or leave one.', ''] : ['Choose a point', 'With one, three, five, seven or nine points something happens.', '']);
      let more = r[2];
      if (k === 5) more = ln ? 'Three of the four points that remain, drawn with a dashed border, are on a line. A symmetry of order three survives, and the golden charge is 144 or −144.' : 'The four points that remain form a parallelogram. The golden number and its conjugate can be exchanged, and the golden charge is zero.';
      $('#kk').textContent = k; $('#kw').textContent = k === 1 ? 'point' : 'points'; $('#ring').innerHTML = r[0]; $('#why').innerHTML = e8(r[1]); $('#more').innerHTML = e8(more);
    };
    for (let i = 0; i < 9; i++) { const b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', `Point in row ${(i / 3 | 0) + 1}, column ${i % 3 + 1}`); b.addEventListener('click', () => { on.has(i) ? on.delete(i) : on.add(i); show(); }); nine.append(b); B.push(b); }
    show();
  }

  // Chapters of a film
  for (const b of all('[data-video]')) b.addEventListener('click', () => {
    const v = document.getElementById(b.dataset.video), go = () => { v.currentTime = +b.dataset.t; v.play().catch(() => {}); };
    if (v.readyState > 0) go(); else { v.addEventListener('loadedmetadata', go, { once: true }); v.preload = 'metadata'; v.load(); }
  });
  // One film at a time
  document.addEventListener('play', e => { for (const v of all('video')) if (v !== e.target) v.pause(); }, true);

  // Search of the articles
  const find = $('#find');
  if (find) {
    let part = '0';
    const run = () => {
      const q = find.value.toLowerCase().trim().split(/\s+/).filter(Boolean); let n = 0;
      for (const s of all('.grp')) {
        let k = 0;
        for (const c of s.querySelectorAll('.card')) { const ok = (part === '0' || c.dataset.part === part) && q.every(w => c.dataset.find.includes(w)); c.hidden = !ok; if (ok) k++; }
        s.hidden = !k; n += k;
      }
      $('#count').textContent = n === 0 ? 'No article matches. Try another word.' : n + (n === 1 ? ' article' : ' articles');
    };
    find.addEventListener('input', run);
    for (const b of all('.chips button')) b.addEventListener('click', () => { part = b.dataset.part; for (const x of all('.chips button')) x.setAttribute('aria-pressed', x === b); run(); });
    run();
  }
}
