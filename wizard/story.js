// 창작 동화 듣기 (둘째 앱). 원고와 시간표는 story-data.js, 목소리는 story/번호.mp3
(() => {
  const ALL = window.STORIES || [], READY = ALL.filter(s => s.dur), BOX = 'story-audio-1';
  const SHELF = { 깔깔: ['깔깔 이야기', '웃음이 빵 터져요'], 두근: ['두근두근 모험', '용기가 쑥쑥 자라요'], 쿨쿨: ['잠자리 이야기', '눈을 감고 들어요'] };
  const $ = (s, e = document) => e.querySelector(s), G = () => window.MW, img = i => `img/m${i}.webp`, mmss = s => `${Math.floor(s / 60)}분 ${String(Math.round(s % 60)).padStart(2, '0')}초`;
  const back = b => `background-image:linear-gradient(#120b2e33,#120b2ecc),url(img/bg${b}.webp)`;
  const au = new Audio(); let cur = null, page = -1, line = -1, blob = '', job = 0, nap = false, lock = null;
  const heard = () => G().S.story ||= {};

  /* ---------- 책장 ---------- */
  function list() {
    stop(); G().music('');
    G().show('story', G().head('이야기 보따리') + Object.entries(SHELF).map(([k, [n, d]]) => { const L = READY.filter(s => s.s === k); return L.length ? `<div class="st-s"><h2>${n} <small class="dim">${d}</small></h2><div class="books">${L.map(s => `<button data-st="open" data-i="${s.id}" style="${back(s.bg)}"><img src="${img(s.p[0].m[0])}" alt=""><b>${s.t}</b><small>${heard()[s.id] ? '<span class="gold">★ 들었어요</span>' : mmss(s.dur)}</small></button>`).join('')}</div></div>` : ''; }).join(''), 'scroll story');
  }

  /* ---------- 들려주기 ---------- */
  function open(id) {
    stop(); G().music(''); cur = READY.find(s => s.id === id); if (!cur) return list(); page = line = -1;
    G().show('story', `<div class="row"><button class="ghost" data-st="list">← 책장</button><b class="st-t">${cur.t}</b></div>
      <div class="stage" id="sg"></div><div class="panel st-x" id="sx"></div>
      <div class="st-d" id="sd">${cur.p.map(() => '<i><u></u></i>').join('')}</div>
      <div class="st-c"><button class="ghost" data-st="prev" aria-label="앞 장면">⏮</button><button class="main" data-st="play" id="sp" aria-label="듣기와 멈추기">⏸</button><button class="ghost" data-st="next" aria-label="다음 장면">⏭</button></div>
      <button class="ghost st-n" data-st="nap" id="sn" aria-pressed="${nap}">${napText()}</button>`, 'playing story', back(cur.bg));
    turn(0); FX.mount($('.stage'), cur.bg - 1); load();
  }
  const napText = () => nap ? '🌙 이어 듣기 켜짐: 다음 이야기도 들려줘요' : '🌙 이어 듣기 꺼짐';
  async function load() {
    const me = ++job, s = cur, url = `story/${String(s.id).padStart(2, '0')}.mp3?v=${s.v}`; $('#sp').textContent = '⏳';
    try {
      let r = null, box = null; try { box = await caches.open(BOX); r = await box.match(url); } catch {}
      if (!r) {
        if (box) for (const k of await box.keys()) if (new URL(k.url).pathname.endsWith(url.split('?')[0])) await box.delete(k); // 다시 녹음한 것이면 옛 소리를 지운다
        r = await fetch(url); if (!r.ok) throw 0; try { await box?.put(url, r.clone()); } catch {}
      }
      const b = await r.blob(); if (me !== job) return; URL.revokeObjectURL(blob); blob = URL.createObjectURL(new Blob([b], { type: 'audio/mpeg' })); au.src = blob; await au.play();
      if ('mediaSession' in navigator) navigator.mediaSession.metadata = new MediaMetadata({ title: s.t, artist: '이야기 보따리' });
    } catch (e) { if (me !== job) return; const p = $('#sp'); if (p) p.textContent = '▶'; if (e?.name !== 'NotAllowedError') { au.removeAttribute('src'); G().toast('인터넷에 연결하면 들을 수 있어요'); } }
  }
  function turn(n) {
    page = n; line = -1; const p = cur.p[n], g = $('#sg'); g.querySelectorAll('.st-m').forEach(x => x.remove());
    g.insertAdjacentHTML('afterbegin', `<div class="st-m c${p.m.length}">${p.m.map(i => `<img src="${img(i)}" alt="">`).join('')}</div>`);
    $('#sx').innerHTML = p.x.map(([t]) => `<span>${t}</span>`).join(' '); $('#sx').scrollTop = 0; mark(0);
  }
  function mark(n) { line = n; $('#sx').querySelectorAll('span').forEach((x, i) => { x.className = i === n ? 'on' : i < n ? 'was' : ''; if (i === n) x.scrollIntoView({ block: 'nearest' }); }); }
  function tick() {
    if (!cur || !$('.playing')) return; const t = au.currentTime + .08, P = cur.p; let n = 0; while (n < P.length - 1 && P[n + 1].at <= t) n++;
    if (n !== page) turn(n); let l = 0; const X = P[n].x; while (l < X.length - 1 && X[l + 1][1] <= t) l++; if (l !== line) mark(l);
    $('#sd').querySelectorAll('u').forEach((u, i) => { const a = P[i].at, z = P[i + 1]?.at ?? cur.dur; u.style.width = Math.max(0, Math.min(1, (t - a) / (z - a))) * 100 + '%'; });
  }
  function jump(d) { if (!au.src) return; const n = Math.max(0, Math.min(cur.p.length - 1, d < 0 && au.currentTime - cur.p[page].at > 2 ? page : page + d)); au.currentTime = cur.p[n].at; tick(); }
  function done() {
    if (!cur) return; const s = cur, h = heard(); h[s.id] = (h[s.id] || 0) + 1; G().save(); const L = READY.filter(x => x.s === s.s), nx = L[(L.indexOf(s) + 1) % L.length];
    if (nap && nx !== s && $('.playing')) return open(nx.id);
    $('#sp').textContent = '↻'; FX.burst($('.st-m'), 'pow', 90);
    $('.sc').insertAdjacentHTML('beforeend', `<div class="panel why st-e" role="dialog"><h2>이야기 끝! ★</h2><p>${s.s === '쿨쿨' ? '눈을 감고 푹 쉬어요.' : '어느 장면이 가장 재미있었나요?'}</p>${nx !== s ? `<button class="main" data-st="open" data-i="${nx.id}">다음: ${nx.t}</button>` : ''}<button class="ghost" data-st="open" data-i="${s.id}">한 번 더 듣기</button><button class="ghost" data-st="list">책장으로</button></div>`);
  }
  function stop() { job++; cur = null; au.pause(); }
  au.addEventListener('timeupdate', tick); au.addEventListener('ended', done);
  au.addEventListener('play', () => { const p = $('#sp'); if (p) p.textContent = '⏸'; navigator.wakeLock?.request('screen').then(l => { lock?.release(); lock = l; }).catch(() => {}); });
  au.addEventListener('pause', () => { const p = $('#sp'); if (p && !au.ended) p.textContent = '▶'; lock?.release().catch(() => {}); lock = null; });
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-st]'); if (!b) return;
    ({ list, open: () => open(+b.dataset.i), prev: () => jump(-1), next: () => jump(1), nap: () => { nap = !nap; b.textContent = napText(); b.setAttribute('aria-pressed', nap); },
      play: () => { if (!au.src || !blob) return load(); if (au.ended) { $('.st-e')?.remove(); au.currentTime = 0; } au.paused ? au.play().catch(() => {}) : au.pause(); } })[b.dataset.st]();
  });
  window.Story = { list, stop, count: READY.length };
})();
