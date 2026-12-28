// 전투 연출: 마법 구슬, 폭발, 충격파, 번개, 떠다니는 빛
(() => {
  let cv, cx, W = 0, H = 0, P = [], raf = 0, last = 0, amb = null, freeze = 0;
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, rnd = (a, b) => a + Math.random() * (b - a);
  function mount(host, place) {
    stop(); cv = document.createElement('canvas'); cv.className = 'fx'; host.appendChild(cv); const d = Math.min(2, devicePixelRatio || 1), r = host.getBoundingClientRect();
    W = r.width; H = r.height; cv.width = W * d; cv.height = H * d; cx = cv.getContext('2d'); cx.scale(d, d); P = []; freeze = 0;
    amb = [['#9be7ff', '#c9a4ff'], ['#ffe08a', '#8affd2'], ['#ffffff', '#ffd9a0']][place]; if (!calm) for (let i = 0; i < 26; i++) mote(true); last = performance.now(); raf = requestAnimationFrame(tick);
  }
  const mote = any => P.push({ k: 'm', x: rnd(0, W), y: any ? rnd(0, H) : H + 5, vx: rnd(-8, 8), vy: rnd(-26, -8), r: rnd(1, 3), c: amb[P.length % 2], t: 0, l: rnd(5, 12) });
  function stop() { cancelAnimationFrame(raf); cv?.remove(); cv = null; P = []; }
  function tick(n) {
    if (!cv?.isConnected) return stop(); let dt = Math.max(0, Math.min(.12, (n - last) / 1000)); last = n; if (freeze > 0) { freeze -= dt; dt *= .12; }
    cx.clearRect(0, 0, W, H); cx.globalCompositeOperation = 'lighter';
    const fin = []; P = P.filter(p => (p.t += dt) < p.l || (p.end && fin.push(p.end), false)); fin.forEach(f => f());
    for (const p of P) { const a = 1 - p.t / p.l; cx.globalAlpha = a; cx.fillStyle = cx.strokeStyle = p.c;
      if (p.k === 'ring') { cx.lineWidth = p.w * a; cx.beginPath(); cx.arc(p.x, p.y, p.r * (1 - a * a), 0, 7); cx.stroke(); }
      else if (p.k === 'glow') { const g = cx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r); g.addColorStop(0, '#fff'); g.addColorStop(.25, p.c); g.addColorStop(1, 'transparent'); cx.fillStyle = g; cx.fillRect(p.x - p.r, p.y - p.r, p.r * 2, p.r * 2); }
      else if (p.k === 'zap') { cx.globalAlpha = a; for (const w of [9, 3]) { cx.lineWidth = w; cx.strokeStyle = w === 3 ? '#fff' : p.c; cx.beginPath(); p.pts.forEach(([x, y], i) => i ? cx.lineTo(x, y) : cx.moveTo(x, y)); cx.stroke(); } }
      else if (p.k === 'orb') { const u = p.t / p.l, e = u * u, x = p.x + (p.tx - p.x) * e + Math.sin(u * Math.PI) * p.b, y = p.y + (p.ty - p.y) * e; cx.globalAlpha = 1; const g = cx.createRadialGradient(x, y, 0, x, y, p.r); g.addColorStop(0, '#fff'); g.addColorStop(.35, p.c); g.addColorStop(1, 'transparent'); cx.fillStyle = g; cx.fillRect(x - p.r, y - p.r, p.r * 2, p.r * 2); if (P.length < 420) for (let i = 0; i < 3; i++) P.push(spark(x, y, p.c, 40, .45)); }
      else { p.x += p.vx * dt; p.y += p.vy * dt; if (p.k === 's') { p.vy += p.g * dt; p.vx *= .985; } cx.globalAlpha = p.k === 'm' ? Math.sin(Math.min(1, p.t / p.l) * Math.PI) * .7 : a; cx.beginPath(); cx.arc(p.x, p.y, p.r, 0, 7); cx.fill(); } }
    cx.globalAlpha = 1; if (!calm && P.filter(p => p.k === 'm').length < 26) mote(); raf = requestAnimationFrame(tick);
  }
  const spark = (x, y, c, v, l, g = 0) => { const a = rnd(0, 6.3), s = rnd(.2, 1) * v; return { k: 's', x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, r: rnd(1.2, 4), c, t: 0, l: rnd(.5, 1) * l, g }; };
  const at = el => { const a = el.getBoundingClientRect(), b = cv.getBoundingClientRect(); return [a.left - b.left + a.width / 2, a.top - b.top + a.height / 2, a.width, a.height]; };
  const COL = { math: ['#46b8ff', '#a7efff'], eng: ['#ff8a2a', '#ffd166'], kor: ['#35e08c', '#d2ffe4'], hg: ['#ff6fc8', '#ffd3f0'], num: ['#a48bff', '#e6dcff'], abc: ['#ffe14d', '#fff6c2'], ga: ['#3fe0d8', '#d0fffb'], pow: ['#ffd166', '#ff5bd8'], hurt: ['#ff4d6d', '#ff9fb0'] };
  function burst(x, y, kind, n) { if (!cv) return; const c = COL[kind]; if (calm) n = 8; for (let i = 0; i < n; i++) P.push(spark(x, y, c[i % 2], 160 + n * 3, 1, 240)); P.push({ k: 'glow', x, y, r: 60 + n, c: c[0], t: 0, l: .35 }, { k: 'ring', x, y, r: 60 + n * 1.3, w: 12, c: c[1], t: 0, l: .5 }); if (n > 80) P.push({ k: 'ring', x, y, r: 260, w: 20, c: c[0], t: 0, l: .8 }); }
  function cast(from, to, kind, combo, done) {
    if (!cv) return done(); const [x, y, w] = at(from), [tx, ty] = at(to), c = COL[kind], n = kind === 'pow' ? 5 : Math.min(3, 1 + Math.floor(combo / 3)); let left = n;
    P.push({ k: 'glow', x: x + w * .2, y, r: 90, c: c[0], t: 0, l: .3 });
    for (let i = 0; i < n; i++) setTimeout(() => cv && P.push({ k: 'orb', x: x + w * .2, y, tx, ty, b: (i - (n - 1) / 2) * 90, r: kind === 'pow' ? 46 : 30, c: c[i % 2], t: 0, l: .34, end: () => { burst(tx, ty, kind, kind === 'pow' ? 60 : 34); if (!--left) done(); } }), i * 80);
  }
  function thunder(to) { if (!cv) return; const [tx, ty] = at(to); for (let j = 0; j < 4; j++) setTimeout(() => { if (!cv) return; const sx = rnd(0, W), pts = []; for (let i = 0; i <= 9; i++) pts.push([sx + (tx - sx) * i / 9 + (i % 9 ? rnd(-26, 26) : 0), ty * i / 9]); P.push({ k: 'zap', pts, c: '#ffd166', t: 0, l: .28 }); }, j * 90); }
  function shake(el, big) { if (calm) return; const m = big ? 12 : 6; el.animate([0, 1, 2, 3, 4, 5].map(i => ({ transform: i === 5 ? 'none' : `translate(${rnd(-m, m)}px,${rnd(-m, m)}px)` })), { duration: big ? 460 : 260 }); }
  window.FX = { mount, stop, cast, burst: (el, k, n) => { if (cv) { const [x, y] = at(el); burst(x, y, k, n); } }, thunder, shake, slow: s => { freeze = s; } };
})();
